import AuthenticationServices
import Capacitor
import KakaoSDKCommon
import KakaoSDKAuth
import KakaoSDKUser
import Security
import UIKit
import OSLog

class AccountBridgeViewController: CAPBridgeViewController {
    private weak var launchCover: UIView?

    override func viewDidLoad() {
        super.viewDidLoad()
        let storyboard = UIStoryboard(name: "LaunchScreen", bundle: nil)
        guard let cover = storyboard.instantiateInitialViewController()?.view else { return }
        cover.frame = view.bounds
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(cover)
        launchCover = cover
        // JS 시작 실패 시에도 오류 화면에 접근할 수 있도록 한다.
        DispatchQueue.main.asyncAfter(deadline: .now() + 12) { [weak self] in
            self?.finishLaunch()
        }
    }

    func finishLaunch() {
        launchCover?.removeFromSuperview()
        launchCover = nil
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AccountPlugin())
    }
}

@objc(AccountPlugin)
public class AccountPlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    public let identifier = "AccountPlugin"
    public let jsName = "NativeAccount"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "finishLaunch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "login", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loginWithApple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "writeSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSession", returnType: CAPPluginReturnPromise)
    ]
    private var loginPending = false
    private let authLog = Logger(subsystem: "com.ddd.banban", category: "SocialAuth")
    private var appleAuthorization: (call: CAPPluginCall, controller: ASAuthorizationController, window: UIWindow)?
    private var keychainQuery: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: Bundle.main.bundleIdentifier ?? "com.ddd.banban",
         kSecAttrAccount as String: "account.session"]
    }

    @objc func finishLaunch(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            (self.bridge?.viewController as? AccountBridgeViewController)?.finishLaunch()
            call.resolve()
        }
    }

    @objc func login(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let key = Bundle.main.object(forInfoDictionaryKey: "KakaoNativeAppKey") as? String,
                  !key.isEmpty, !key.contains("$("), key != "YOUR_NATIVE_APP_KEY" else {
                call.reject("카카오 네이티브 앱 키를 설정해 주세요.", "NOT_CONFIGURED")
                return
            }
            guard !self.loginPending, self.appleAuthorization == nil else { call.reject("로그인이 진행 중이에요."); return }
            self.loginPending = true
            let completion: (OAuthToken?, Error?) -> Void = { token, error in
                self.loginPending = false
                if let error = error {
                    var code = "KAKAO_LOGIN_FAILED"
                    if let sdkError = error as? SdkError {
                        switch sdkError {
                        case .AuthFailed(let reason, let info):
                            code = reason.rawValue
                            let detail = (info?.errorDescription ?? "")
                                .replacingOccurrences(of: "[A-Za-z0-9_-]{24,}", with: "[redacted]", options: .regularExpression)
                            self.authLog.error("Kakao OAuth failure: reason=\(reason.rawValue, privacy: .public) description=\(detail, privacy: .public)")
                        case .ClientFailed(let reason, _):
                            code = String(describing: reason)
                            self.authLog.error("Kakao client failure: code=\(code, privacy: .public)")
                        default:
                            self.authLog.error("Kakao SDK failure: unclassified")
                        }
                    } else {
                        let nativeError = error as NSError
                        self.authLog.error("Kakao transport failure: domain=\(nativeError.domain, privacy: .public) code=\(nativeError.code)")
                    }
                    call.reject("카카오 로그인을 완료하지 못했어요. (\(code))", code)
                } else if let idToken = token?.idToken {
                    self.authLog.info("Kakao ID token received; continuing to backend login")
                    call.resolve(["idToken": idToken])
                } else {
                    call.reject("카카오 OpenID Connect 설정을 확인해 주세요.", "MISSING_ID_TOKEN")
                }
            }
            if UserApi.isKakaoTalkLoginAvailable() {
                UserApi.shared.loginWithKakaoTalk(completion: completion)
            } else {
                UserApi.shared.loginWithKakaoAccount(completion: completion)
            }
        }
    }

    @objc func loginWithApple(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard !self.loginPending, self.appleAuthorization == nil else {
                call.reject("로그인이 진행 중이에요.")
                return
            }
            guard let window = self.bridge?.viewController?.view.window else {
                call.reject("Apple 로그인 화면을 열 수 없어요. 다시 시도해 주세요.")
                return
            }

            let request = ASAuthorizationAppleIDProvider().createRequest()
            let controller = ASAuthorizationController(authorizationRequests: [request])
            self.appleAuthorization = (call, controller, window)
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return appleAuthorization?.window ?? ASPresentationAnchor()
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let pending = appleAuthorization, pending.controller === controller else { return }
        appleAuthorization = nil
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = credential.identityToken,
              let idToken = String(data: data, encoding: .utf8), !idToken.isEmpty else {
            pending.call.reject("Apple 로그인 정보를 받지 못했어요. 다시 시도해 주세요.")
            return
        }
        pending.call.resolve(["idToken": idToken])
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        guard let pending = appleAuthorization, pending.controller === controller else { return }
        appleAuthorization = nil
        if (error as? ASAuthorizationError)?.code == .canceled {
            pending.call.reject("Apple 로그인이 취소됐어요.", "CANCELED")
        } else {
            pending.call.reject("Apple 로그인을 완료하지 못했어요. 다시 시도해 주세요.")
        }
    }

    @objc func readSession(_ call: CAPPluginCall) {
        var query = keychainQuery
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var result: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        if status == errSecItemNotFound { call.resolve(); return }
        guard status == errSecSuccess, let data = result as? Data,
              let value = String(data: data, encoding: .utf8) else {
            call.reject("로그인 정보를 읽지 못했어요."); return
        }
        call.resolve(["value": value])
    }

    @objc func writeSession(_ call: CAPPluginCall) {
        guard let value = call.getString("value"), let data = value.data(using: .utf8) else {
            call.reject("로그인 정보가 올바르지 않아요."); return
        }
        let query = keychainQuery
        var status = SecItemUpdate(query as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if status == errSecItemNotFound {
            var item = query
            item[kSecValueData as String] = data
            item[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
            status = SecItemAdd(item as CFDictionary, nil)
        }
        guard status == errSecSuccess else { call.reject("로그인 정보를 저장하지 못했어요."); return }
        call.resolve()
    }

    @objc func clearSession(_ call: CAPPluginCall) {
        let status = SecItemDelete(keychainQuery as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else {
            call.reject("로그인 정보를 삭제하지 못했어요."); return
        }
        call.resolve()
    }
}

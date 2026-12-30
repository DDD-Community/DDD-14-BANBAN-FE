import UIKit
import UserNotifications
import Capacitor
import KakaoSDKAuth

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var returningFromBackground = false
    private weak var resumeSplash: UIView?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        let controller = AccountBridgeViewController()
        window?.rootViewController = controller
        window?.makeKeyAndVisible()

        // 종료된 앱을 알림으로 연 경우에도 JS 리스너가 붙을 때까지 플러그인이 탭을 보관한다.
        if let response = connectionOptions.notificationResponse,
           response.notification.request.trigger is UNPushNotificationTrigger {
            controller.bridge?.notificationRouter.pushNotificationHandler?.didReceive(response: response)
        }

        for context in connectionOptions.urlContexts where AuthApi.isKakaoTalkLoginUrl(context.url) {
            _ = AuthController.handleOpenUrl(url: context.url)
        }
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func sceneDidEnterBackground(_ scene: UIScene) {
        resumeSplash?.removeFromSuperview()
        returningFromBackground = true
    }

    func sceneWillEnterForeground(_ scene: UIScene) {
        // 최초 실행은 AccountBridgeViewController가 처리한다. 권한 창 등으로 잠시 비활성화된 경우도 제외한다.
        guard returningFromBackground, let window else { return }
        returningFromBackground = false
        let storyboard = UIStoryboard(name: "LaunchScreen", bundle: nil)
        guard let splash = storyboard.instantiateInitialViewController()?.view else { return }

        splash.frame = window.bounds
        splash.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        splash.isUserInteractionEnabled = true
        window.addSubview(splash)
        resumeSplash = splash

        // 빠르게 다시 열어도 이전 타이머는 해당 화면만 제거한다.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak splash] in
            splash?.removeFromSuperview()
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        let remaining = Set(URLContexts.filter { context in
            if AuthApi.isKakaoTalkLoginUrl(context.url) {
                resumeSplash?.removeFromSuperview()
                return !AuthController.handleOpenUrl(url: context.url)
            }
            return true
        })
        SceneDelegateProxy.shared.scene(scene, openURLContexts: remaining)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

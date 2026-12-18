import UIKit
import Capacitor
import KakaoSDKAuth

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = AccountBridgeViewController()
        window?.makeKeyAndVisible()

        for context in connectionOptions.urlContexts where AuthApi.isKakaoTalkLoginUrl(context.url) {
            _ = AuthController.handleOpenUrl(url: context.url)
        }
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        let remaining = Set(URLContexts.filter { context in
            if AuthApi.isKakaoTalkLoginUrl(context.url) {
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

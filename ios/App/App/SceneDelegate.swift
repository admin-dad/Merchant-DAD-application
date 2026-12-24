import UIKit
import Capacitor
import WebKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.backgroundColor = .white
        window?.rootViewController = AppContainerController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

private final class AppContainerController: UIViewController {
    private let bridge = CAPBridgeViewController()
    private var loadingObservation: NSKeyValueObservation?
    private var launchOverlay: UIView?

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white

        // Constrain the entire web viewport, including fixed headers and drawers.
        addChild(bridge)
        let content = bridge.view!
        content.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(content)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            content.topAnchor.constraint(equalTo: safe.topAnchor),
            content.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            content.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            content.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        bridge.didMove(toParent: self)

        guard let web = bridge.webView else { return }
        web.isOpaque = false
        web.backgroundColor = .white
        web.scrollView.backgroundColor = .white
        web.underPageBackgroundColor = .white

        // Keep the launch artwork in place during the first remote navigation.
        let storyboard = UIStoryboard(name: "LaunchScreen", bundle: nil)
        guard let overlay = storyboard.instantiateInitialViewController()?.view else { return }
        launchOverlay = overlay
        overlay.frame = view.bounds
        overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(overlay)

        let spinner = UIActivityIndicatorView(style: .medium)
        spinner.color = UIColor(red: 0.12, green: 0.38, blue: 0.68, alpha: 1)
        spinner.translatesAutoresizingMaskIntoConstraints = false
        overlay.addSubview(spinner)
        NSLayoutConstraint.activate([
            spinner.centerXAnchor.constraint(equalTo: overlay.centerXAnchor),
            spinner.centerYAnchor.constraint(equalTo: overlay.centerYAnchor, constant: 104)
        ])
        spinner.startAnimating()

        // Observe loading without replacing Capacitor's navigation delegate.
        loadingObservation = web.observe(\.isLoading, options: [.initial, .new]) { [weak self] _, _ in
            DispatchQueue.main.async {
                guard let web = self?.bridge.webView, !web.isLoading, web.url != nil else { return }
                self?.dismissLaunchOverlay()
            }
        }
        // Never leave the offline page or retry controls behind a stuck spinner.
        DispatchQueue.main.asyncAfter(deadline: .now() + 15) { [weak self] in
            self?.dismissLaunchOverlay()
        }
    }

    private func dismissLaunchOverlay() {
        guard let overlay = launchOverlay else { return }
        loadingObservation = nil
        launchOverlay = nil
        overlay.isUserInteractionEnabled = false
        UIView.animate(withDuration: 0.2, animations: {
            overlay.alpha = 0
        }, completion: { _ in overlay.removeFromSuperview() })
    }
}

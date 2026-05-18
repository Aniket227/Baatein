import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import Firebase
import GoogleSignIn

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    FirebaseApp.configure()

    // Configure default Google Sign-In client ID from Firebase (native fallback)
    if let clientID = FirebaseApp.app()?.options.clientID {
      GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: clientID)
    }
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "Baatein",
      in: window,
      launchOptions: launchOptions
    )

    window?.preventScreenshots()

    return true
  }
}

private extension UIWindow {
  func preventScreenshots() {
    let secureField = UITextField()
    secureField.isSecureTextEntry = true
    addSubview(secureField)
    secureField.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      secureField.centerXAnchor.constraint(equalTo: centerXAnchor),
      secureField.centerYAnchor.constraint(equalTo: centerYAnchor),
    ])
    layer.superlayer?.addSublayer(secureField.layer)
    if let secureLayer = secureField.layer.sublayers?.first {
      secureLayer.addSublayer(layer)
    }
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}

// swift-tools-version:5.7
import PackageDescription

let package = Package(
    name: "SankaraID",
    platforms: [.iOS(.v14)],
    products: [
        .library(name: "SankaraID", targets: ["SankaraID"]),
    ],
    targets: [
        .target(name: "SankaraID", path: "ios/Sources/SankaraID"),
        .testTarget(name: "SankaraIDTests", dependencies: ["SankaraID"], path: "ios/Tests/SankaraIDTests"),
    ]
)

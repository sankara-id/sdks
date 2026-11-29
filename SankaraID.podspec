Pod::Spec.new do |spec|
  spec.name = "SankaraID"
  spec.version = "1.0.0"
  spec.summary = "Parcours de vérification d'identité Sankara ID pour iOS."
  spec.homepage = "https://developers.sankara.africa"
  spec.license = { :type => "Apache-2.0", :file => "LICENSE" }
  spec.author = { "Nimba Solution" => "contact@sankara.africa" }
  spec.platform = :ios, "14.0"
  spec.swift_version = "5.7"
  spec.source = { :git => "https://github.com/sankara-id/sdks.git", :tag => spec.version.to_s }
  spec.source_files = "ios/Sources/SankaraID/**/*.swift"
  spec.frameworks = "WebKit", "AVFoundation"
end

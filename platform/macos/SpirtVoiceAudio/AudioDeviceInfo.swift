import Foundation
import CoreAudio

/// A small, platform-neutral representation of a Core Audio endpoint.
struct AudioDeviceInfo: Identifiable, Codable {
    let id: UInt32
    let name: String
    let isInput: Bool
    let isOutput: Bool

    var stableID: String { "core-audio-\(id)" }
}

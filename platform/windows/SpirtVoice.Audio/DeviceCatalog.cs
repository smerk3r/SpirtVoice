using NAudio.CoreAudioApi;

namespace SpirtVoice.Audio;

/// <summary>Windows endpoint discovery for microphone and playback device selection.</summary>
public sealed class DeviceCatalog
{
    private readonly MMDeviceEnumerator enumerator = new();

    public IReadOnlyList<(string Id, string Name)> GetCaptureDevices() =>
        enumerator.EnumerateAudioEndPoints(DataFlow.Capture, DeviceState.Active)
            .Select(device => (device.ID, device.FriendlyName))
            .ToArray();

    public IReadOnlyList<(string Id, string Name)> GetPlaybackDevices() =>
        enumerator.EnumerateAudioEndPoints(DataFlow.Render, DeviceState.Active)
            .Select(device => (device.ID, device.FriendlyName))
            .ToArray();
}

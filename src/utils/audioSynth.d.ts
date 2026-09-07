declare class OceanAudioEngine {
    private ctx;
    private noiseNode;
    private gainNode;
    private lfo;
    private isPlaying;
    init(): void;
    startOceanAmbient(): void;
    stopOceanAmbient(): void;
    toggle(): boolean;
    playSonarPing(): void;
    isAudioActive(): boolean;
}
export declare const oceanAudio: OceanAudioEngine;
export {};

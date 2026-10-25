// D78: the microphone's first channel, posted to the page in blocks of about 85 ms (4096 samples at 48 kHz).
const BLOCK_SAMPLES = 4096;

class CaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(BLOCK_SAMPLES);
    this.filled = 0;
  }

  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel === undefined) return true;

    const room = BLOCK_SAMPLES - this.filled;
    const head = channel.subarray(0, room);
    this.block.set(head, this.filled);
    this.filled += head.length;
    if (this.filled === BLOCK_SAMPLES) {
      this.port.postMessage(this.block);
      this.block = new Float32Array(BLOCK_SAMPLES);
      this.block.set(channel.subarray(room), 0);
      this.filled = channel.length - room;
    }
    return true;
  }
}

registerProcessor("work-os-capture", CaptureProcessor);

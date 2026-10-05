/**
 * @fileOverview Production-Grade WebRTC Signaling Protocol
 * Optimized for high-fidelity 1-to-1 synchronization across the global grid.
 */

export const WEBRTC_CONFIG = {
  iceServers: [
    { urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] },
  ],
  iceCandidatePoolSize: 10,
};

/**
 * Normalizes hardware access for browser-agnostic media capture.
 */
export const startLocalStream = async (type: "VIDEO" | "AUDIO") => {
  const constraints: MediaStreamConstraints = {
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
    video: type === "VIDEO" ? {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode: "user"
    } : false,
  };

  return await navigator.mediaDevices.getUserMedia(constraints);
};

export const createPeerConnection = () => {
  return new RTCPeerConnection(WEBRTC_CONFIG);
};

export const createOffer = async (pc: RTCPeerConnection) => {
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  return offer;
};

export const createAnswer = async (pc: RTCPeerConnection, offer: RTCSessionDescriptionInit) => {
  await pc.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  return answer;
};

export const addAnswer = async (pc: RTCPeerConnection, answer: RTCSessionDescriptionInit) => {
  if (!pc.currentRemoteDescription) {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
  }
};

/**
 * @fileOverview Standard WebRTC Signaling Protocol for GIFGC Direct Signal Conferencing.
 */

const servers = {
  iceServers: [
    {
      urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"],
    },
  ],
  iceCandidatePoolSize: 10,
};

export const startLocalStream = async (video: boolean = true, audio: boolean = true) => {
  return await navigator.mediaDevices.getUserMedia({
    video,
    audio,
  });
};

export const createPeerConnection = (onTrack: (stream: MediaStream) => void) => {
  const pc = new RTCPeerConnection(servers);

  pc.ontrack = (event) => {
    onTrack(event.streams[0]);
  };

  return pc;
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
  await pc.setRemoteDescription(new RTCSessionDescription(answer));
};

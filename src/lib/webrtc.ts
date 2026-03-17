/**
 * @fileOverview WebRTC Signaling Protocol for GIFGC Direct Signal Conferencing.
 * Provides tactical abstractions for peer-to-peer media synchronization.
 */

let localStream: MediaStream | null = null;
let peerConnection: RTCPeerConnection | null = null;

const servers = {
  iceServers: [
    {
      urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"],
    },
  ],
  iceCandidatePoolSize: 10,
};

export const startLocalStream = async (video: boolean = true, audio: boolean = true) => {
  localStream = await navigator.mediaDevices.getUserMedia({
    video,
    audio,
  });
  return localStream;
};

export const createPeerConnection = (onTrack: (stream: MediaStream) => void) => {
  if (!localStream) throw new Error("Local stream not initialized");
  
  peerConnection = new RTCPeerConnection(servers);

  localStream.getTracks().forEach((track) => {
    peerConnection?.addTrack(track, localStream!);
  });

  peerConnection.ontrack = (event) => {
    onTrack(event.streams[0]);
  };

  return peerConnection;
};

export const createOffer = async () => {
  if (!peerConnection) throw new Error("PeerConnection not established");
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  return offer;
};

export const createAnswer = async (offer: RTCSessionDescriptionInit) => {
  if (!peerConnection) throw new Error("PeerConnection not established");
  await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  return answer;
};

export const addAnswer = async (answer: RTCSessionDescriptionInit) => {
  if (!peerConnection) throw new Error("PeerConnection not established");
  await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
};

export const terminateWebRTC = () => {
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }
};

// FaceRecognition.jsx

import React, { useRef, useEffect } from "react";
import * as faceapi from "face-api.js";

export default function FaceRecognition() {
  const videoRef = useRef();

  useEffect(() => {
    startVideo();
    loadModels();
  }, []);

  const startVideo = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });

    videoRef.current.srcObject = stream;
  };

  const loadModels = async () => {
    await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
    await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
    await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
  };

  return <video ref={videoRef} autoPlay muted width="640" height="480" />;
}

import React, { useEffect, useRef, useState } from 'react';
// import { Pose, Results } from '@mediapipe/pose'; // Removed to fix ESM error
import { PoseResults } from '../types';

interface CameraHandlerProps {
  onResults: (results: PoseResults) => void;
}

const CameraHandler: React.FC<CameraHandlerProps> = ({ onResults }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let camera: any = null;
    let pose: any = null;

    const setupMediaPipe = async () => {
      try {
        if (!videoRef.current) return;

        // Access global Pose from script tag
        // @ts-ignore
        const Pose = window.Pose;
        if (!Pose) {
            throw new Error("MediaPipe Pose library not loaded");
        }

        pose = new Pose({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
          },
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        pose.onResults((results: any) => {
            if (results.poseLandmarks) {
                onResults({
                    poseLandmarks: results.poseLandmarks
                });
            }
        });

        // @ts-ignore - Camera is loaded globally via script tag
        const CameraClass = window.Camera;
        
        if (!CameraClass) {
          throw new Error("Camera Utils library not loaded");
        }

        camera = new CameraClass(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current && pose) {
              await pose.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });

        await camera.start();
      } catch (err) {
        console.error("Camera setup error:", err);
        setError("Could not start camera. Check permissions/network.");
      }
    };

    setupMediaPipe();

    return () => {
      if (camera) {
        try { camera.stop(); } catch(e) { console.warn(e) }
      }
      if (pose) {
        try { pose.close(); } catch(e) { console.warn(e) }
      }
    };
  }, [onResults]);

  if (error) {
    return <div className="absolute top-4 left-4 text-red-500 bg-black/80 p-2 text-xs border border-red-900">{error}</div>;
  }

  // Hidden video element
  return (
    <video
      ref={videoRef}
      className="hidden"
      playsInline
      muted
      autoPlay
    />
  );
};

export default CameraHandler;
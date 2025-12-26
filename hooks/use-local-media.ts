"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export function useLocalMedia() {
  const [micEnabled, setMicEnabled] = useState(false)
  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const attachStream = useCallback(() => {
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      // for safety, autoplay on user gesture typically; but attempt:
      videoRef.current.play().catch(() => {
        /* ignore */
      })
    }
  }, [])

  const ensureStream = useCallback(
    async (needAudio: boolean, needVideo: boolean) => {
      try {
        setError(null)
        const current = streamRef.current
        const hasVideo = !!current?.getVideoTracks().length
        const hasAudio = !!current?.getAudioTracks().length

        // If current stream satisfies needs, no-op
        if (current && (!needVideo || hasVideo) && (!needAudio || hasAudio)) {
          return current
        }

        // Build constraints from needs
        const constraints: MediaStreamConstraints = {
          video: needVideo,
          audio: needAudio,
        }

        // Request new stream (or additional tracks)
        const newStream = await navigator.mediaDevices.getUserMedia(constraints)

        if (current) {
          // Stop old tracks of same kind to avoid duplicates
          if (needVideo) {
            current.getVideoTracks().forEach((t) => t.stop())
          }
          if (needAudio) {
            current.getAudioTracks().forEach((t) => t.stop())
          }
          // Add tracks from newStream into current
          newStream.getTracks().forEach((t) => current.addTrack(t))
          streamRef.current = current
        } else {
          streamRef.current = newStream
        }

        attachStream()
        return streamRef.current
      } catch (e) {
        const msg = (e as Error)?.message || "Unable to access media devices"
        setError(msg)
        throw e
      }
    },
    [attachStream],
  )

  const toggleCamera = useCallback(
    async (enable: boolean) => {
      if (enable) {
        await ensureStream(micEnabled, true)
        streamRef.current?.getVideoTracks().forEach((t) => {
          t.enabled = true
        })
        setCameraEnabled(true)
        attachStream()
      } else {
        streamRef.current?.getVideoTracks().forEach((t) => {
          t.stop()
          t.enabled = false
          if (streamRef.current) {
            streamRef.current.removeTrack(t)
          }
        })
        setCameraEnabled(false)
        attachStream()
      }
    },
    [attachStream, ensureStream, micEnabled],
  )

  const toggleMic = useCallback(
    async (enable: boolean) => {
      if (enable) {
        await ensureStream(true, cameraEnabled)
        streamRef.current?.getAudioTracks().forEach((t) => {
          t.enabled = true
        })
        setMicEnabled(true)
        attachStream()
      } else {
        streamRef.current?.getAudioTracks().forEach((t) => {
          t.stop()
          t.enabled = false
          if (streamRef.current) {
            streamRef.current.removeTrack(t)
          }
        })
        setMicEnabled(false)
        attachStream()
      }
    },
    [attachStream, ensureStream, cameraEnabled],
  )

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  return {
    videoRef,
    micEnabled,
    cameraEnabled,
    error,
    toggleMic,
    toggleCamera,
  }
}

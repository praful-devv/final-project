import React, { useState, useEffect, useRef } from "react";
import * as faceapi from "face-api.js";
import {
  Calendar,
  Users,
  Activity,
  BarChart3,
  Plus,
  Check,
  X,
  Edit2,
  Trash2,
  Clock,
  BookOpen,
  Search,
  Download,
  Bell,
  TrendingUp,
  Award,
  AlertCircle,
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Camera,
  CheckCircle,
  XCircle,
  Loader,
} from "lucide-react";
import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────
const Login = ({ onSwitchToRegister }) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password,
      );
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential"
          ? "Invalid email or password."
          : err.code === "auth/too-many-requests"
            ? "Too many attempts. Try later."
            : "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl w-16 h-16 flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h2 className="mt-4 text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              EduTrack Pro
            </h2>
            <p className="mt-1 text-sm text-gray-500">Teacher Login</p>
          </div>
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  required
                  placeholder="teacher@school.com"
                  value={credentials.email}
                  onChange={(e) =>
                    setCredentials({ ...credentials, email: e.target.value })
                  }
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Your password"
                  value={credentials.password}
                  onChange={(e) =>
                    setCredentials({ ...credentials, password: e.target.value })
                  }
                  className="pl-10 pr-12 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all flex justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-gray-500">
            No account?{" "}
            <button
              onClick={onSwitchToRegister}
              className="text-blue-600 font-medium hover:underline"
            >
              Register as Teacher
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────────────────────────────────────────
const Register = ({ onSwitchToLogin }) => {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    school: "",
    subject: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (!form.subject) return setError("Please select your subject.");
    setLoading(true);
    setError("");
    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );
      await setDoc(doc(db, "teachers", user.uid), {
        uid: user.uid,
        name: form.fullName,
        email: form.email,
        school: form.school,
        subject: form.subject,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err.code === "auth/email-already-in-use"
          ? "Email already registered."
          : err.code === "auth/weak-password"
            ? "Password too weak."
            : "Registration failed. Try again.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="mx-auto bg-gradient-to-r from-green-600 to-emerald-600 p-3 rounded-xl w-16 h-16 flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <h2 className="mt-4 text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              Teacher Registration
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Create your EduTrack account
            </p>
          </div>
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  required
                  placeholder="teacher@school.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  School
                </label>
                <input
                  type="text"
                  placeholder="School name"
                  value={form.school}
                  onChange={(e) => setForm({ ...form, school: e.target.value })}
                  className="px-3 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <select
                  required
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  className="px-3 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select</option>
                  {[
                    "Mathematics",
                    "Physics",
                    "Chemistry",
                    "Biology",
                    "English",
                    "History",
                    "Computer Science",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="pl-10 pr-12 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  required
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({ ...form, confirmPassword: e.target.value })
                  }
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 transition-all flex justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-gray-500">
            Already registered?{" "}
            <button
              onClick={onSwitchToLogin}
              className="text-green-600 font-medium hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// FACE ENROLLMENT MODAL  (inline, no separate file)
// ─────────────────────────────────────────────────────────────────────────────
const FaceEnrollmentModal = ({ student, onEnrolled, onClose }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [capturing, setCapturing] = useState(false);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [modelsReady, setModelsReady] = useState(false);

  useEffect(() => {
    loadModelsAndCam();
    return () => stopCam();
  }, []);

  const loadModelsAndCam = async () => {
    setStatus("loading");
    setMessage("Loading AI models...");
    try {
      // Load models only if not already loaded
      if (!faceapi.nets.tinyFaceDetector.isLoaded) {
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      }
      if (!faceapi.nets.faceLandmark68Net.isLoaded) {
        await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
      }
      if (!faceapi.nets.faceRecognitionNet.isLoaded) {
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
      }
      setModelsReady(true);
      setMessage("");
      setStatus("idle");
    } catch (err) {
      console.error("Model load error:", err);
      setMessage(
        "Failed to load AI models. Check /public/models/ folder exists.",
      );
      setStatus("error");
      return;
    }
    // Start camera after models load
    await startCam();
  };

  const startCam = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMessage("Camera not supported. Please use Chrome.");
        setStatus("error");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(console.error);
        };
      }
    } catch (err) {
      if (err.name === "NotReadableError") {
        setMessage("Camera in use by another app. Close Zoom/Teams and retry.");
      } else if (err.name === "NotFoundError") {
        setMessage("No camera found on this device.");
      } else {
        setMessage(`Camera error: ${err.name} — ${err.message}`);
      }
      setStatus("error");
    }
  };

  const stopCam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const captureAndEnroll = async () => {
    if (!modelsReady) {
      setMessage("Models still loading, please wait...");
      return;
    }
    setCapturing(true);
    setStatus("capturing");
    setMessage("Detecting face...");
    try {
      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions(),
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setMessage("No face detected. Make sure your face is clearly visible.");
        setStatus("error");
        setCapturing(false);
        return;
      }

      const descriptor = Array.from(detection.descriptor);
      await updateDoc(doc(db, "students", student.id), {
        faceDescriptor: descriptor,
      });
      setStatus("success");
      setMessage(`✅ Face enrolled for ${student.name}!`);
      stopCam();
      setTimeout(() => onEnrolled(), 1500);
    } catch (err) {
      setMessage("Error: " + err.message);
      setStatus("error");
      console.error(err);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Enroll Face</h3>
            <p className="text-sm text-gray-500">
              {student.name} · {student.rollNo}
            </p>
          </div>
          <button
            onClick={() => {
              stopCam();
              onClose();
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="relative bg-gray-900" style={{ height: 300 }}>
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className="border-4 border-dashed border-white border-opacity-70 rounded-full"
              style={{ width: 170, height: 210 }}
            />
          </div>
          <div className="absolute bottom-3 left-0 right-0 text-center">
            <span className="text-white text-xs bg-black bg-opacity-50 px-3 py-1 rounded-full">
              Position face inside the oval
            </span>
          </div>
        </div>

        {message && (
          <div
            className={`mx-4 mt-4 p-3 rounded-lg flex items-center space-x-2 text-sm ${
              status === "success"
                ? "bg-green-50 text-green-800"
                : status === "error"
                  ? "bg-red-50 text-red-800"
                  : "bg-blue-50 text-blue-800"
            }`}
          >
            {status === "success" ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : status === "error" ? (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <Loader className="w-4 h-4 flex-shrink-0 animate-spin" />
            )}
            <span>{message}</span>
          </div>
        )}

        <div className="p-4 flex space-x-3">
          <button
            onClick={captureAndEnroll}
            disabled={capturing || status === "success" || !modelsReady}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <Camera className="w-4 h-4" />
            <span>
              {!modelsReady
                ? "Loading models..."
                : capturing
                  ? "Capturing..."
                  : "Capture Face"}
            </span>
          </button>
          <button
            onClick={() => {
              stopCam();
              onClose();
            }}
            className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// FACE ATTENDANCE PANEL  (inline, no separate file)
// ─────────────────────────────────────────────────────────────────────────────
const FaceAttendancePanel = ({
  teacher,
  students,
  currentMonth,
  currentYear,
  onRefreshStudents,
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [knownFaces, setKnownFaces] = useState([]);
  const [markedToday, setMarkedToday] = useState(new Set());
  const [detectionLog, setDetectionLog] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadingMsg, setLoadingMsg] = useState("Loading AI models...");

  const LECTURES_PER_MONTH = 22;

  useEffect(() => {
    loadModels();
    buildKnownFaces();
    loadTodayMarked();
    return () => stopCamera();
  }, []);

  // Rebuild known faces whenever students prop updates (e.g. after enrollment)
  useEffect(() => {
    buildKnownFaces();
  }, [students]);

  const loadModels = async () => {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
        faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
        faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
      ]);
      setModelsLoaded(true);
      setStatus("idle");
      setLoadingMsg("");
    } catch (err) {
      setStatus("error");
      setLoadingMsg(
        "Error loading models. Make sure /public/models/ folder exists.",
      );
      console.error(err);
    }
  };

  const buildKnownFaces = () => {
    const faces = [];
    students.forEach((s) => {
      if (s.faceDescriptor) {
        faces.push({
          studentId: s.id,
          name: s.name,
          rollNo: s.rollNo,
          descriptor: new Float32Array(s.faceDescriptor),
        });
      }
    });
    setKnownFaces(faces);
  };

  const loadTodayMarked = async () => {
    const today = new Date().toISOString().split("T")[0];
    const q = query(
      collection(db, "attendance"),
      where("teacherId", "==", teacher.uid),
      where("date", "==", today),
      where("subject", "==", teacher.subject),
    );
    const snap = await getDocs(q);
    const marked = new Set();
    snap.docs.forEach((d) => {
      if (d.data().status === "present") marked.add(d.data().studentId);
    });
    setMarkedToday(marked);
  };

  const startCamera = async () => {
    if (!modelsLoaded) return alert("AI models still loading, please wait.");
    if (knownFaces.length === 0)
      return alert(
        "No enrolled students found.\n\nGo to Students tab → click 📷 on a student to enroll their face first.",
      );
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraActive(true);
      setStatus("scanning");
      startDetectionLoop();
    } catch {
      alert("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    clearInterval(intervalRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setStatus("idle");
  };

  const startDetectionLoop = () => {
    intervalRef.current = setInterval(async () => {
      if (videoRef.current && canvasRef.current) await detectAndRecognize();
    }, 1500);
  };

  const detectAndRecognize = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const detections = await faceapi
      .detectAllFaces(
        video,
        new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 }),
      )
      .withFaceLandmarks()
      .withFaceDescriptors();

    const dims = faceapi.matchDimensions(canvas, video, true);
    const resized = faceapi.resizeResults(detections, dims);
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (detections.length === 0) return;
    if (knownFaces.length === 0) return;

    const labeled = knownFaces.map(
      (f) => new faceapi.LabeledFaceDescriptors(f.studentId, [f.descriptor]),
    );
    const matcher = new faceapi.FaceMatcher(labeled, 0.5);

    for (const det of resized) {
      const match = matcher.findBestMatch(det.descriptor);
      const isKnown = match.label !== "unknown";
      const student = knownFaces.find((f) => f.studentId === match.label);
      const box = det.detection.box;

      // Draw bounding box
      ctx.strokeStyle = isKnown ? "#22c55e" : "#ef4444";
      ctx.lineWidth = 3;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      // Draw label background
      const label = isKnown ? `${student.name} ✓` : "Unknown";
      ctx.font = "bold 14px sans-serif";
      const textW = ctx.measureText(label).width + 12;
      ctx.fillStyle = isKnown ? "#22c55e" : "#ef4444";
      ctx.fillRect(box.x, box.y - 28, textW, 28);

      // Draw label text
      ctx.fillStyle = "white";
      ctx.fillText(label, box.x + 6, box.y - 8);

      // Auto-mark attendance
      if (isKnown && !markedToday.has(match.label)) {
        await markPresent(match.label, student.name);
      }
    }
  };

  const markPresent = async (studentId, studentName) => {
    const today = new Date().toISOString().split("T")[0];
    const key = `${studentId}-${teacher.subject}-${today}`;
    try {
      await setDoc(doc(db, "attendance", key), {
        studentId,
        teacherId: teacher.uid,
        subject: teacher.subject,
        date: today,
        status: "present",
        method: "face_recognition",
        timestamp: new Date().toISOString(),
      });

      setMarkedToday((prev) => new Set([...prev, studentId]));

      setDetectionLog((prev) => [
        { name: studentName, time: new Date().toLocaleTimeString() },
        ...prev.slice(0, 19),
      ]);

      // Recalc percentage
      const q = query(
        collection(db, "attendance"),
        where("studentId", "==", studentId),
        where("teacherId", "==", teacher.uid),
        where("subject", "==", teacher.subject),
        where("status", "==", "present"),
      );
      const snap = await getDocs(q);
      const presentCount = snap.docs.filter((d) => {
        const date = new Date(d.data().date);
        return (
          date.getMonth() === currentMonth && date.getFullYear() === currentYear
        );
      }).length;
      const pct = Math.round((presentCount / LECTURES_PER_MONTH) * 100);
      await updateDoc(doc(db, "students", studentId), {
        [`attendance.${teacher.subject}`]: pct,
        overallAttendance: pct,
      });

      if (onRefreshStudents) onRefreshStudents();
    } catch (err) {
      console.error("Error marking attendance:", err);
    }
  };

  const enrolledCount = knownFaces.length;
  const notEnrolledCount = students.length - enrolledCount;

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div
        className={`rounded-xl p-4 flex items-center space-x-3 border ${
          status === "loading"
            ? "bg-yellow-50 border-yellow-200"
            : status === "scanning"
              ? "bg-green-50 border-green-200"
              : status === "error"
                ? "bg-red-50 border-red-200"
                : "bg-blue-50 border-blue-200"
        }`}
      >
        {status === "loading" && (
          <Loader className="w-5 h-5 text-yellow-500 animate-spin flex-shrink-0" />
        )}
        {status === "scanning" && (
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse flex-shrink-0" />
        )}
        {status === "idle" && (
          <Camera className="w-5 h-5 text-blue-600 flex-shrink-0" />
        )}
        {status === "error" && (
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
        )}
        <div>
          <p
            className={`font-semibold text-sm ${
              status === "loading"
                ? "text-yellow-800"
                : status === "scanning"
                  ? "text-green-800"
                  : status === "error"
                    ? "text-red-800"
                    : "text-blue-800"
            }`}
          >
            {status === "loading"
              ? "Loading AI face recognition models..."
              : status === "scanning"
                ? `🎥 Scanning — ${teacher.subject}`
                : status === "error"
                  ? loadingMsg
                  : "AI ready. Click Start Camera to begin auto-attendance."}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {enrolledCount} face{enrolledCount !== 1 ? "s" : ""} enrolled ·{" "}
            {notEnrolledCount > 0 ? `${notEnrolledCount} not enrolled · ` : ""}
            {markedToday.size} marked present today
          </p>
        </div>
      </div>

      {notEnrolledCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>
              {notEnrolledCount} student{notEnrolledCount > 1 ? "s" : ""}
            </strong>{" "}
            not yet enrolled. Go to <strong>Students tab</strong> → click the{" "}
            <strong>📷 camera icon</strong> next to each student to enroll their
            face.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Live Camera Feed</h3>
            <div className="flex space-x-2">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm hover:from-blue-700 hover:to-indigo-700"
                >
                  <Camera className="w-4 h-4" />
                  <span>Start Camera</span>
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Stop</span>
                </button>
              )}
            </div>
          </div>
          <div className="relative bg-gray-900" style={{ minHeight: 360 }}>
            <video
              ref={videoRef}
              muted
              playsInline
              className="w-full object-cover"
              style={{
                display: cameraActive ? "block" : "none",
                maxHeight: 400,
              }}
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full"
              style={{ display: cameraActive ? "block" : "none" }}
            />
            {!cameraActive && (
              <div className="flex items-center justify-center h-64 text-gray-500 flex-col space-y-3">
                <Camera className="w-16 h-16 opacity-20" />
                <p className="text-sm">Camera off</p>
                <p className="text-xs text-gray-400">
                  Green box = recognized · Red box = unknown
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Live log */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Detection Log</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Auto-marked present via face ID
            </p>
          </div>
          <div className="overflow-y-auto flex-1" style={{ maxHeight: 380 }}>
            {detectionLog.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm flex flex-col items-center space-y-2">
                <Users className="w-8 h-8 opacity-20" />
                <p>No detections yet</p>
              </div>
            ) : (
              detectionLog.map((log, i) => (
                <div
                  key={i}
                  className="flex items-center space-x-3 px-4 py-3 border-b border-gray-50 hover:bg-green-50"
                >
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {log.name}
                    </p>
                    <p className="text-xs text-gray-400">{log.time}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                    Present
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Today's summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">
          Today's Summary —{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-3xl font-bold text-green-600">
              {markedToday.size}
            </p>
            <p className="text-xs text-gray-500 mt-1">Present (Face ID)</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-3xl font-bold text-gray-600">
              {enrolledCount - markedToday.size}
            </p>
            <p className="text-xs text-gray-500 mt-1">Not Yet Detected</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-3xl font-bold text-blue-600">{enrolledCount}</p>
            <p className="text-xs text-gray-500 mt-1">Total Enrolled</p>
          </div>
        </div>
      </div>

      {/* Enrollment status table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            Student Enrollment Status
          </h3>
        </div>
        <div className="divide-y divide-gray-100">
          {students.map((s) => {
            const enrolled = !!s.faceDescriptor;
            const present = markedToday.has(s.id);
            return (
              <div
                key={s.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                    {s.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {s.name}
                    </p>
                    <p className="text-xs text-gray-500">{s.rollNo}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      enrolled
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {enrolled ? "📷 Enrolled" : "Not Enrolled"}
                  </span>
                  {present && (
                    <span className="text-xs px-2 py-1 rounded-full font-medium bg-green-100 text-green-800">
                      ✓ Present
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────
const App = () => {
  const [user, setUser] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [authView, setAuthView] = useState("login");
  const [authLoading, setAuthLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [dataLoading, setDataLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [enrollingStudent, setEnrollingStudent] = useState(null); // ← face enrollment
  const [attendanceMode, setAttendanceMode] = useState("manual"); // ← manual | face

  const [newStudent, setNewStudent] = useState({
    name: "",
    rollNo: "",
    email: "",
    phone: "",
  });
  const [newActivity, setNewActivity] = useState({
    title: "",
    date: "",
    time: "",
    type: "Lecture",
    description: "",
  });

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(new Date().getFullYear());

  const LECTURES_PER_MONTH = 22;
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // ── Auth ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const snap = await getDoc(doc(db, "teachers", firebaseUser.uid));
        if (snap.exists()) setTeacher(snap.data());
      } else {
        setUser(null);
        setTeacher(null);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (teacher) {
      fetchStudents();
      fetchActivities();
      fetchAttendance();
    }
  }, [teacher]);

  // ── Firestore ──────────────────────────────────────────────────────────────
  const fetchStudents = async () => {
    setDataLoading(true);
    try {
      const q = query(
        collection(db, "students"),
        where("teacherId", "==", teacher.uid),
      );
      const snap = await getDocs(q);
      setStudents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } finally {
      setDataLoading(false);
    }
  };

  const fetchActivities = async () => {
    const q = query(
      collection(db, "activities"),
      where("teacherId", "==", teacher.uid),
    );
    const snap = await getDocs(q);
    setActivities(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const fetchAttendance = async () => {
    const q = query(
      collection(db, "attendance"),
      where("teacherId", "==", teacher.uid),
    );
    const snap = await getDocs(q);
    const data = {};
    snap.docs.forEach((d) => {
      data[d.id] = d.data();
    });
    setAttendance(data);
  };

  const handleLogout = () => signOut(auth);

  // ── Students ───────────────────────────────────────────────────────────────
  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.rollNo || !newStudent.email)
      return alert("Please fill Name, Roll No, Email.");
    try {
      const ref = await addDoc(collection(db, "students"), {
        ...newStudent,
        teacherId: teacher.uid,
        attendance: { [teacher.subject]: 0 },
        overallAttendance: 0,
        grade: "N/A",
        createdAt: new Date().toISOString(),
      });
      setStudents([
        ...students,
        {
          id: ref.id,
          ...newStudent,
          teacherId: teacher.uid,
          attendance: { [teacher.subject]: 0 },
          overallAttendance: 0,
          grade: "N/A",
        },
      ]);
      setNewStudent({ name: "", rollNo: "", email: "", phone: "" });
      setShowAddStudent(false);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleUpdateStudent = async () => {
    try {
      await updateDoc(doc(db, "students", editingStudent.id), {
        name: editingStudent.name,
        rollNo: editingStudent.rollNo,
        email: editingStudent.email,
        phone: editingStudent.phone,
      });
      setStudents(
        students.map((s) => (s.id === editingStudent.id ? editingStudent : s)),
      );
      setEditingStudent(null);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    await deleteDoc(doc(db, "students", id));
    setStudents(students.filter((s) => s.id !== id));
  };

  // ── Activities ─────────────────────────────────────────────────────────────
  const handleAddActivity = async () => {
    if (!newActivity.title || !newActivity.date || !newActivity.time)
      return alert("Please fill Title, Date, Time.");
    try {
      const ref = await addDoc(collection(db, "activities"), {
        ...newActivity,
        teacherId: teacher.uid,
        subject: teacher.subject,
        status: "Upcoming",
        createdAt: new Date().toISOString(),
      });
      setActivities([
        ...activities,
        { id: ref.id, ...newActivity, status: "Upcoming" },
      ]);
      setNewActivity({
        title: "",
        date: "",
        time: "",
        type: "Lecture",
        description: "",
      });
      setShowAddActivity(false);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!window.confirm("Delete this activity?")) return;
    await deleteDoc(doc(db, "activities", id));
    setActivities(activities.filter((a) => a.id !== id));
  };

  const toggleActivityStatus = async (id) => {
    const act = activities.find((a) => a.id === id);
    const next = act.status === "Upcoming" ? "Completed" : "Upcoming";
    await updateDoc(doc(db, "activities", id), { status: next });
    setActivities(
      activities.map((a) => (a.id === id ? { ...a, status: next } : a)),
    );
  };

  // ── Manual Attendance ──────────────────────────────────────────────────────
  const markAttendance = async (studentId, status) => {
    const today = new Date().toISOString().split("T")[0];
    const key = `${studentId}-${teacher.subject}-${today}`;
    try {
      await setDoc(doc(db, "attendance", key), {
        studentId,
        teacherId: teacher.uid,
        subject: teacher.subject,
        date: today,
        status,
        timestamp: new Date().toISOString(),
      });
      const newAtt = {
        ...attendance,
        [key]: {
          studentId,
          status,
          subject: teacher.subject,
          date: today,
          teacherId: teacher.uid,
        },
      };
      setAttendance(newAtt);
      await recalcAttendance(studentId, newAtt);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const recalcAttendance = async (studentId, attData) => {
    const presentCount = Object.values(attData).filter(
      (r) =>
        r.studentId === studentId &&
        r.subject === teacher.subject &&
        r.teacherId === teacher.uid &&
        new Date(r.date).getMonth() === currentMonth &&
        new Date(r.date).getFullYear() === currentYear &&
        r.status === "present",
    ).length;
    const pct = Math.round((presentCount / LECTURES_PER_MONTH) * 100);
    await updateDoc(doc(db, "students", studentId), {
      [`attendance.${teacher.subject}`]: pct,
      overallAttendance: pct,
    });
    setStudents(
      students.map((s) =>
        s.id === studentId
          ? {
              ...s,
              attendance: { ...s.attendance, [teacher.subject]: pct },
              overallAttendance: pct,
            }
          : s,
      ),
    );
  };

  const getTodayStatus = (studentId) => {
    const today = new Date().toISOString().split("T")[0];
    return attendance[`${studentId}-${teacher.subject}-${today}`]?.status;
  };

  const getMonthlyPresent = (studentId) =>
    Object.values(attendance).filter(
      (r) =>
        r.studentId === studentId &&
        r.subject === teacher.subject &&
        new Date(r.date).getMonth() === currentMonth &&
        new Date(r.date).getFullYear() === currentYear &&
        r.status === "present",
    ).length;

  // ── Stats ──────────────────────────────────────────────────────────────────
  const avgAttendance = students.length
    ? students.reduce((a, s) => a + (s.overallAttendance || 0), 0) /
      students.length
    : 0;
  const lowAttendanceCount = students.filter(
    (s) => (s.overallAttendance || 0) < 75,
  ).length;
  const upcomingCount = activities.filter(
    (a) => a.status === "Upcoming",
  ).length;

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const filteredActivities = activities.filter(
    (a) =>
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterType === "all" || a.type === filterType),
  );

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ students, activities, attendance, teacher }, null, 2)],
      { type: "application/json" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `edutrack-${teacher.subject}-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  // ── Guards ─────────────────────────────────────────────────────────────────
  if (authLoading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading EduTrack Pro...</p>
        </div>
      </div>
    );

  if (!user || !teacher)
    return authView === "login" ? (
      <Login onSwitchToRegister={() => setAuthView("register")} />
    ) : (
      <Register onSwitchToLogin={() => setAuthView("login")} />
    );

  if (dataLoading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600" />
      </div>
    );

  // ── UI ─────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Face Enrollment Modal */}
      {enrollingStudent && (
        <FaceEnrollmentModal
          student={enrollingStudent}
          onEnrolled={() => {
            setEnrollingStudent(null);
            fetchStudents();
          }}
          onClose={() => setEnrollingStudent(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                EduTrack Pro
              </h1>
              <p className="text-xs text-gray-500">
                {teacher.name} ·{" "}
                <span className="font-medium text-indigo-600">
                  {teacher.subject}
                </span>
                {teacher.school ? ` · ${teacher.school}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={exportData}
              className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Nav */}
      <nav className="bg-white shadow-sm sticky top-[65px] z-40 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-6 overflow-x-auto">
            {[
              { id: "dashboard", label: "Dashboard", icon: BarChart3 },
              { id: "students", label: "Students", icon: Users },
              { id: "attendance", label: "Attendance", icon: Calendar },
              { id: "activities", label: "Activities", icon: Activity },
              { id: "reports", label: "Reports", icon: TrendingUp },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Total Students",
                  value: students.length,
                  icon: Users,
                  color: "from-blue-500 to-blue-600",
                  sub: `in ${teacher.subject}`,
                },
                {
                  label: "Avg Attendance",
                  value: `${avgAttendance.toFixed(1)}%`,
                  icon: Calendar,
                  color: "from-green-500 to-green-600",
                  sub: "this month",
                },
                {
                  label: "Activities",
                  value: activities.length,
                  icon: Activity,
                  color: "from-purple-500 to-purple-600",
                  sub: `${upcomingCount} upcoming`,
                },
                {
                  label: "Low Attendance",
                  value: lowAttendanceCount,
                  icon: AlertCircle,
                  color: "from-orange-500 to-orange-600",
                  sub: "below 75%",
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        {card.label}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">
                        {card.value}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
                    </div>
                    <div
                      className={`bg-gradient-to-br ${card.color} p-3 rounded-lg`}
                    >
                      <card.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Upcoming Activities
                </h3>
                {activities
                  .filter((a) => a.status === "Upcoming")
                  .slice(0, 4)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between p-3 bg-blue-50 rounded-lg mb-2"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {a.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {a.date} at {a.time}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {a.type}
                      </span>
                    </div>
                  ))}
                {!activities.filter((a) => a.status === "Upcoming").length && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No upcoming activities
                  </p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">
                    Top Performers
                  </h3>
                  <Award className="w-5 h-5 text-yellow-500" />
                </div>
                {[...students]
                  .sort((a, b) => b.overallAttendance - a.overallAttendance)
                  .slice(0, 5)
                  .map((s, i) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-3 bg-purple-50 rounded-lg mb-2"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="relative">
                          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold">
                            {s.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </div>
                          {i < 3 && (
                            <div className="absolute -top-1 -right-1 bg-yellow-400 text-yellow-900 w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold border border-white">
                              {i + 1}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {s.name}
                          </p>
                          <p className="text-xs text-gray-500">{s.rollNo}</p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-900 text-sm">
                        {s.overallAttendance}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {lowAttendanceCount > 0 && (
              <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <p className="text-sm text-red-800">
                  <strong>
                    {lowAttendanceCount} student
                    {lowAttendanceCount > 1 ? "s" : ""}
                  </strong>{" "}
                  in {teacher.subject} have attendance below 75%.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── STUDENTS ── */}
        {activeTab === "students" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Students — {teacher.subject}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {students.length} enrolled
                </p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 w-full sm:w-56 text-sm"
                  />
                </div>
                <button
                  onClick={() => setShowAddStudent(true)}
                  className="flex items-center space-x-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:from-blue-700 hover:to-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>
              </div>
            </div>

            {showAddStudent && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Add New Student
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ["text", "Full Name", "name"],
                    ["text", "Roll Number", "rollNo"],
                    ["email", "Email", "email"],
                    ["tel", "Phone", "phone"],
                  ].map(([type, ph, key]) => (
                    <input
                      key={key}
                      type={type}
                      placeholder={ph}
                      value={newStudent[key]}
                      onChange={(e) =>
                        setNewStudent({ ...newStudent, [key]: e.target.value })
                      }
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  ))}
                </div>
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={handleAddStudent}
                    className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setShowAddStudent(false)}
                    className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {editingStudent && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Edit Student
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ["text", "Full Name", "name"],
                    ["text", "Roll Number", "rollNo"],
                    ["email", "Email", "email"],
                    ["tel", "Phone", "phone"],
                  ].map(([type, ph, key]) => (
                    <input
                      key={key}
                      type={type}
                      placeholder={ph}
                      value={editingStudent[key] || ""}
                      onChange={(e) =>
                        setEditingStudent({
                          ...editingStudent,
                          [key]: e.target.value,
                        })
                      }
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  ))}
                </div>
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={handleUpdateStudent}
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => setEditingStudent(null)}
                    className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {[
                        "Student",
                        "Roll No",
                        "Contact",
                        `${teacher.subject} Attendance`,
                        "Face",
                        "Grade",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredStudents.map((s) => {
                      const att = s.attendance?.[teacher.subject] || 0;
                      const faceEnrolled = !!s.faceDescriptor;
                      return (
                        <tr
                          key={s.id}
                          className="hover:bg-blue-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-3">
                              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold">
                                {s.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {s.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {s.rollNo}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-900">{s.email}</p>
                            <p className="text-xs text-gray-500">{s.phone}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${att >= 90 ? "bg-green-500" : att >= 75 ? "bg-blue-500" : att >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                                  style={{ width: `${att}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium">
                                {att}%
                              </span>
                            </div>
                          </td>
                          {/* Face enrollment status + button */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => setEnrollingStudent(s)}
                              title={
                                faceEnrolled ? "Re-enroll face" : "Enroll face"
                              }
                              className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                                faceEnrolled
                                  ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                              }`}
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>
                                {faceEnrolled ? "Enrolled ✓" : "Enroll"}
                              </span>
                            </button>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                s.grade === "A+" || s.grade === "A"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {s.grade}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setEditingStudent(s)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteStudent(s.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="text-center py-8 text-gray-400 text-sm"
                        >
                          No students found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── ATTENDANCE ── */}
        {activeTab === "attendance" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Attendance — {teacher.subject}
                </h2>
                <p className="text-gray-500 text-sm">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              {/* Month selector (only for manual) */}
              {attendanceMode === "manual" && (
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700">
                    Month:
                  </span>
                  <select
                    value={currentMonth}
                    onChange={(e) => setCurrentMonth(+e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i}>
                        {m} {currentYear}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Mode Toggle */}
            <div className="flex space-x-3">
              <button
                onClick={() => setAttendanceMode("manual")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  attendanceMode === "manual"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
                }`}
              >
                <Check className="w-4 h-4" />
                <span>✋ Manual</span>
              </button>
              <button
                onClick={() => setAttendanceMode("face")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  attendanceMode === "face"
                    ? "bg-purple-600 text-white shadow-md"
                    : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>🤖 AI Face Recognition</span>
              </button>
            </div>

            {/* Face Recognition Panel */}
            {attendanceMode === "face" && (
              <FaceAttendancePanel
                teacher={teacher}
                students={students}
                currentMonth={currentMonth}
                currentYear={currentYear}
                onRefreshStudents={fetchStudents}
              />
            )}

            {/* Manual Attendance Table */}
            {attendanceMode === "manual" && (
              <>
                <div className="bg-blue-50 rounded-lg p-4 flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-blue-900">
                      Subject: {teacher.subject} — {MONTHS[currentMonth]}{" "}
                      {currentYear}
                    </p>
                    <p className="text-xs text-blue-700">
                      Assumed {LECTURES_PER_MONTH} lectures per month
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          "Student",
                          "Roll No",
                          `${teacher.subject} %`,
                          "Monthly (Present/22)",
                          "Today's Status",
                          "Mark",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {students.map((s) => {
                        const status = getTodayStatus(s.id);
                        const att = s.attendance?.[teacher.subject] || 0;
                        const presentCount = getMonthlyPresent(s.id);
                        return (
                          <tr key={s.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold">
                                  {s.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </div>
                                <span className="text-sm font-medium text-gray-900">
                                  {s.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {s.rollNo}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${att >= 90 ? "bg-green-500" : att >= 75 ? "bg-blue-500" : att >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                                    style={{ width: `${att}%` }}
                                  />
                                </div>
                                <span className="text-sm font-medium">
                                  {att}%
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {presentCount}/{LECTURES_PER_MONTH}
                            </td>
                            <td className="px-6 py-4">
                              {status === "present" && (
                                <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 font-medium">
                                  Present
                                </span>
                              )}
                              {status === "absent" && (
                                <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800 font-medium">
                                  Absent
                                </span>
                              )}
                              {!status && (
                                <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                                  Not Marked
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() =>
                                    markAttendance(s.id, "present")
                                  }
                                  className={`p-2 rounded-lg ${status === "present" ? "bg-green-600 text-white" : "bg-green-100 text-green-600 hover:bg-green-200"}`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => markAttendance(s.id, "absent")}
                                  className={`p-2 rounded-lg ${status === "absent" ? "bg-red-600 text-white" : "bg-red-100 text-red-600 hover:bg-red-200"}`}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {students.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="text-center py-8 text-gray-400 text-sm"
                          >
                            No students yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── ACTIVITIES ── */}
        {activeTab === "activities" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Activities — {teacher.subject}
                </h2>
                <p className="text-gray-500 text-sm">
                  {activities.length} total
                </p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full sm:w-48"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All</option>
                  {[
                    "Lecture",
                    "Assessment",
                    "Project",
                    "Presentation",
                    "Workshop",
                  ].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <button
                  onClick={() => setShowAddActivity(true)}
                  className="flex items-center space-x-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {showAddActivity && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">
                  New Activity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newActivity.title}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, title: e.target.value })
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <select
                    value={newActivity.type}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, type: e.target.value })
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    {[
                      "Lecture",
                      "Assessment",
                      "Project",
                      "Presentation",
                      "Workshop",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newActivity.date}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, date: e.target.value })
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="time"
                    value={newActivity.time}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, time: e.target.value })
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newActivity.description}
                    onChange={(e) =>
                      setNewActivity({
                        ...newActivity,
                        description: e.target.value,
                      })
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm md:col-span-2"
                  />
                </div>
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={handleAddActivity}
                    className="px-5 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setShowAddActivity(false)}
                    className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredActivities.map((a) => (
                <div
                  key={a.id}
                  className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        a.type === "Assessment"
                          ? "bg-red-100 text-red-800"
                          : a.type === "Project"
                            ? "bg-blue-100 text-blue-800"
                            : a.type === "Presentation"
                              ? "bg-purple-100 text-purple-800"
                              : a.type === "Workshop"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {a.type}
                    </span>
                    <button
                      onClick={() => handleDeleteActivity(a.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {a.title}
                  </h3>
                  {a.description && (
                    <p className="text-xs text-gray-500 mb-3">
                      {a.description}
                    </p>
                  )}
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(a.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {a.time}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        a.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {a.status}
                    </span>
                    <button
                      onClick={() => toggleActivityStatus(a.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Toggle
                    </button>
                  </div>
                </div>
              ))}
              {filteredActivities.length === 0 && (
                <div className="col-span-3 text-center py-12 text-gray-400 text-sm">
                  No activities yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── REPORTS ── */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Reports — {teacher.subject}
              </h2>
              <p className="text-gray-500 text-sm">
                Student performance overview
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Attendance Distribution
                </h3>
                {[
                  {
                    range: "90–100%",
                    count: students.filter((s) => s.overallAttendance >= 90)
                      .length,
                    color: "bg-green-500",
                  },
                  {
                    range: "75–89%",
                    count: students.filter(
                      (s) =>
                        s.overallAttendance >= 75 && s.overallAttendance < 90,
                    ).length,
                    color: "bg-blue-500",
                  },
                  {
                    range: "60–74%",
                    count: students.filter(
                      (s) =>
                        s.overallAttendance >= 60 && s.overallAttendance < 75,
                    ).length,
                    color: "bg-yellow-500",
                  },
                  {
                    range: "Below 60%",
                    count: students.filter((s) => s.overallAttendance < 60)
                      .length,
                    color: "bg-red-500",
                  },
                ].map((item) => (
                  <div key={item.range} className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{item.range}</span>
                      <span className="font-bold">{item.count} students</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className={`${item.color} h-2.5 rounded-full`}
                        style={{
                          width: students.length
                            ? `${(item.count / students.length) * 100}%`
                            : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Quick Stats
                </h3>
                {[
                  {
                    label: "Average Attendance",
                    value: `${avgAttendance.toFixed(1)}%`,
                    bg: "bg-blue-50",
                    color: "text-blue-600",
                  },
                  {
                    label: "Students ≥ 90%",
                    value: students.filter((s) => s.overallAttendance >= 90)
                      .length,
                    bg: "bg-green-50",
                    color: "text-green-600",
                  },
                  {
                    label: "Students < 75%",
                    value: lowAttendanceCount,
                    bg: "bg-red-50",
                    color: "text-red-600",
                  },
                  {
                    label: "Total Activities",
                    value: activities.length,
                    bg: "bg-purple-50",
                    color: "text-purple-600",
                  },
                  {
                    label: "Face-Enrolled Students",
                    value: students.filter((s) => s.faceDescriptor).length,
                    bg: "bg-indigo-50",
                    color: "text-indigo-600",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`flex justify-between items-center p-3 ${stat.bg} rounded-lg mb-3`}
                  >
                    <span className="text-gray-700 text-sm">{stat.label}</span>
                    <span className={`text-xl font-bold ${stat.color}`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

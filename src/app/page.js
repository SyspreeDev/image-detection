"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [isValid, setIsValid] = useState(null);
  const [sharpnessScore, setSharpnessScore] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));

    // Reset
    setMessage("");
    setIsValid(null);
    setSharpnessScore(null);
  };

  const handleSubmit = () => {
    if (!file) {
      setMessage("Please upload an image first.");
      setIsValid(false);
      return;
    }

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const data = imageData.data;

      let diff = 0;

      for (let i = 0; i < data.length - 4; i += 4) {
        const current =
          data[i] + data[i + 1] + data[i + 2];

        const next =
          data[i + 4] +
          data[i + 5] +
          data[i + 6];

        diff += Math.abs(current - next);
      }

      const sharpness = diff / (data.length / 4);

      setSharpnessScore(sharpness.toFixed(2));

      // Adjust this threshold as needed
      if (sharpness < 20) {
        setIsValid(false);
        setMessage("Image is blurry.");
      } else {
        setIsValid(true);
        setMessage("Image is clear.");
      }
    };

    img.src = preview;
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-2">
          Image Blur Detection
        </h1>

        <p className="text-gray-500 text-center mb-8">
          Upload a document image and check whether it is blurry or clear.
        </p>

        {/* Upload Box */}
        <label className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-black transition">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="text-center">
            <p className="text-lg font-medium">
              Click to Upload Image
            </p>

            <p className="text-sm text-gray-500 mt-2">
              JPG, PNG supported
            </p>
          </div>
        </label>

        {/* Image Preview */}
        {preview && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">
              Uploaded Image
            </h2>

            <img
              src={preview}
              alt="Preview"
              className="w-full rounded-xl border"
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full mt-8 bg-black text-white py-3 rounded-xl font-medium hover:opacity-90 transition"
        >
          Submit
        </button>

        {/* Result */}
        {message && (
          <div
            className={`mt-6 p-4 rounded-xl border text-center font-medium ${
              isValid
                ? "bg-green-100 border-green-300 text-green-700"
                : "bg-red-100 border-red-300 text-red-700"
            }`}
          >
            <p>{message}</p>

            {sharpnessScore && (
              <p className="mt-2 text-sm">
                Sharpness Score: {sharpnessScore}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
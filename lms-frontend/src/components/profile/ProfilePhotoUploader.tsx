"use client";

import React, { useState, useRef } from "react";
import { Camera, Trash2, UploadCloud, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";
import UserAvatar from "@/components/ui/UserAvatar";
import ImageCropModal from "./ImageCropModal";
import { useAuth } from "@/context/AuthContext";

interface ProfilePhotoUploaderProps {
  user: any;
  onAvatarUpdated: (newAvatarUrl: string | null) => void;
}

export default function ProfilePhotoUploader({
  user,
  onAvatarUpdated,
}: ProfilePhotoUploaderProps) {
  const { updateUserAvatar } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };


  const validateFile = (file: File): boolean => {
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type.toLowerCase())) {
      showToast("error", "Only JPG, PNG and WEBP files are allowed.");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Maximum upload size is 5MB.");
      return false;
    }
    return true;
  };

  const handleFileSelect = (file: File) => {
    if (!validateFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleCroppedUpload = async (croppedBlob: Blob) => {
    setCropImageSrc(null);
    setUploading(true);
    setUploadProgress(20);

    const avatarFile = new File([croppedBlob], "avatar.jpg", { type: "image/jpeg" });

    const formData = new FormData();
    formData.append("avatar", avatarFile, "avatar.jpg");
    formData.append("file", avatarFile, "avatar.jpg");

    console.log("[ProfilePhotoUploader] File to upload:", avatarFile);
    for (const pair of formData.entries()) {
      console.log("[ProfilePhotoUploader] FormData Entry:", pair[0], pair[1]);
    }



    try {
      setUploadProgress(50);
      const res = await api.post("/profile/avatar", formData, {
        headers: { "Content-Type": undefined },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(pct);
          }
        },
      });


      const newAvatarUrl = res.data?.avatarUrl;
      setUploadProgress(100);
      if (updateUserAvatar) updateUserAvatar(newAvatarUrl);
      onAvatarUpdated(newAvatarUrl);
      showToast("success", "Profile picture uploaded successfully.");
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      const displayMsg = typeof serverMsg === "string" 
        ? serverMsg 
        : typeof serverMsg === "object" && serverMsg?.message 
        ? serverMsg.message 
        : err.message || "Upload failed. Please try again.";
      showToast("error", displayMsg);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }

  };

  const handleRemoveAvatar = async () => {
    setShowDeleteConfirm(false);
    setUploading(true);
    try {
      await api.delete("/profile/avatar");
      if (updateUserAvatar) updateUserAvatar(null);
      onAvatarUpdated(null);
      showToast("success", "Profile picture removed successfully.");

    } catch {
      showToast("error", "Failed to remove profile picture.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Banner */}
      {toast && (
        <div
          className={`p-3 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all animate-in fade-in ${
            toast.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300"
              : "bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Upload Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col sm:flex-row items-center gap-6 p-6 rounded-3xl border-2 border-dashed transition-all ${
          isDragOver
            ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 scale-[1.01]"
            : "border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50"
        }`}
      >
        {/* Avatar Display */}
        <div className="relative group shrink-0">
          <UserAvatar user={user} size="xl" showOnlineStatus={false} className="w-20 h-20 sm:w-20 sm:h-20" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:pointer-events-none"
            aria-label="Upload photo"
          >
            <Camera size={20} />
          </button>
        </div>

        {/* Info & Drag-Drop Actions */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div>
            <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Profile Photo</h4>
            <p className="text-xs text-gray-500">
              Drag and drop your image here, or click to browse. Accepted: JPG, PNG, WEBP (Max 5MB).
            </p>
          </div>

          {/* Upload Progress Bar */}
          {uploading && (
            <div className="space-y-1 max-w-xs">
              <div className="flex justify-between text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                <span className="flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <UploadCloud size={14} /> Upload Image
                </>
              )}
            </button>

            {user?.avatarUrl && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={uploading}
                className="px-4 py-2 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} /> Remove Photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Image Crop Modal */}
      {cropImageSrc && (
        <ImageCropModal
          imageSrc={cropImageSrc}
          onCropComplete={handleCroppedUpload}
          onCancel={() => setCropImageSrc(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-xs w-full shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <Trash2 size={22} />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Remove profile picture?</h3>
              <p className="text-xs text-gray-500 mt-1">This will delete your custom photo and revert your avatar to your initials.</p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="flex-1 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

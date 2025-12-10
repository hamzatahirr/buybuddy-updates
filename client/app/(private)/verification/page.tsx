"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Info,
} from "lucide-react";
import { useSubmitVerificationMutation } from "@/app/store/apis/UserApi";
import { useAuth } from "@/app/hooks/useAuth";
import useToast from "@/app/hooks/ui/useToast";
import MainLayout from "@/app/components/templates/MainLayout";
import Image from "next/image";

interface VerificationFormData {
  studentIdCard?: FileList;
  feeChallan?: FileList;
}

const VerificationPage = () => {
  const [submitVerification, { isLoading }] = useSubmitVerificationMutation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [selectedFiles, setSelectedFiles] = useState<{
    studentIdCard?: File;
    feeChallan?: File;
  }>({});
  const [previewUrls, setPreviewUrls] = useState<{
    studentIdCard?: string;
    feeChallan?: string;
  }>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<VerificationFormData>();

  const handleFileSelect = (
    fieldName: 'studentIdCard' | 'feeChallan',
    files: FileList | null
  ) => {
    if (!files || files.length === 0) {
      setSelectedFiles(prev => ({ ...prev, [fieldName]: undefined }));
      setPreviewUrls(prev => ({ ...prev, [fieldName]: undefined }));
      return;
    }

    const file = files[0];

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError(fieldName, {
        type: 'manual',
        message: 'Please select a valid image file (JPG, PNG) or PDF.'
      });
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(fieldName, {
        type: 'manual',
        message: 'File size must be less than 5MB.'
      });
      return;
    }

    setSelectedFiles(prev => ({ ...prev, [fieldName]: file }));

    // Create preview URL for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrls(prev => ({ ...prev, [fieldName]: url }));
    } else {
      setPreviewUrls(prev => ({ ...prev, [fieldName]: undefined }));
    }
  };

  const removeFile = (fieldName: 'studentIdCard' | 'feeChallan') => {
    setSelectedFiles(prev => ({ ...prev, [fieldName]: undefined }));
    setPreviewUrls(prev => ({ ...prev, [fieldName]: undefined }));
  };

  const onSubmit = async (data: VerificationFormData) => {
    if (!selectedFiles.studentIdCard && !selectedFiles.feeChallan) {
      showToast("Please upload at least one document", "error");
      return;
    }

    try {
      const formData = new FormData();

      if (selectedFiles.studentIdCard) {
        formData.append('studentIdCard', selectedFiles.studentIdCard);
      }

      if (selectedFiles.feeChallan) {
        formData.append('feeChallan', selectedFiles.feeChallan);
      }

      await submitVerification(formData).unwrap();

      showToast("Verification documents submitted successfully! Please wait for admin approval.", "success");

      // Redirect to home or profile page
      router.push("/profile");

    } catch (error: any) {
      console.error("Verification submission error:", error);
      const errorMessage = error?.data?.message || "Failed to submit verification documents";
      showToast(errorMessage, "error");
    }
  };

  const FilePreview = ({
    file,
    previewUrl,
    fieldName,
    label
  }: {
    file?: File;
    previewUrl?: string;
    fieldName: 'studentIdCard' | 'feeChallan';
    label: string;
  }) => {
    if (!file) return null;

    return (
      <div className="relative bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            {previewUrl ? (
              <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={previewUrl}
                  alt={label}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-900">{label}</p>
              <p className="text-xs text-gray-500">
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
              {file.type.startsWith('image/') && (
                <p className="text-xs text-green-600">✓ Image file</p>
              )}
              {file.type === 'application/pdf' && (
                <p className="text-xs text-blue-600">✓ PDF file</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => removeFile(fieldName)}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  const FileUploadArea = ({
    fieldName,
    label,
    description,
    register,
    error
  }: {
    fieldName: 'studentIdCard' | 'feeChallan';
    label: string;
    description: string;
    register: any;
    error?: string;
  }) => {
    const hasFile = !!selectedFiles[fieldName];

    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </label>

        {hasFile ? (
          <FilePreview
            file={selectedFiles[fieldName]}
            previewUrl={previewUrls[fieldName]}
            fieldName={fieldName}
            label={label}
          />
        ) : (
          <div className="relative">
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,application/pdf"
              {...register(fieldName)}
              onChange={(e) => handleFileSelect(fieldName, e.target.files)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-900">
                  Click to upload {label.toLowerCase()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {description}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  JPG, PNG, PDF up to 5MB
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-white">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">Student Verification</h1>
                  <p className="text-indigo-100 mt-1">
                    Complete your verification to access all platform features
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 py-8">
              {/* Info Alert */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Verification Required</p>
                    <p className="mt-1">
                      As a campus e-commerce platform, we need to verify your student status.
                      Please upload your student ID card and/or fee challan for verification.
                      Our admin team will review your documents within 24-48 hours.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <FileUploadArea
                  fieldName="studentIdCard"
                  label="Student ID Card"
                  description="Upload a clear photo of your student ID card"
                  register={register}
                  error={errors.studentIdCard?.message}
                />

                <FileUploadArea
                  fieldName="feeChallan"
                  label="Fee Challan"
                  description="Upload your latest fee challan or payment receipt"
                  register={register}
                  error={errors.feeChallan?.message}
                />

                {/* Submit Button */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || (!selectedFiles.studentIdCard && !selectedFiles.feeChallan)}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{isLoading ? "Submitting..." : "Submit for Verification"}</span>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
};

export default VerificationPage;

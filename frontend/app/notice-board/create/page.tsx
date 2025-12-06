"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import axios from "axios"
import { useRouter } from "next/navigation"
import { Button } from "@/components/UI/Button"
import { Input } from "@/components/UI/Input"
import { Select } from "@/components/UI/Select"
import { Cloud, X, FileText, ChevronLeft } from "lucide-react"
import Link from "next/link"

const noticeSchema = z.object({
    target: z.string().min(1, { message: "Target is required" }),
    title: z.string().min(1, { message: "Title is required" }),
    employeeId: z.string().optional(),
    employeeName: z.string().optional(),
    position: z.string().optional(),
    noticeType: z.string().min(1, { message: "Notice Type is required" }),
    publishDate: z.string().min(1, { message: "Publish Date is required" }),
    body: z.string().optional(),
}).refine((data) => {
    // If target is "Individual", employee fields are required
    if (data.target === "Individual") {
        return !!data.employeeName && !!data.position;
    }
    return true;
}, {
    message: "Employee Name and Position are required when target is Individual",
    path: ["employeeName"], // This will show error on employeeName field
})

type NoticeFormValues = z.infer<typeof noticeSchema>

export default function CreateNoticePage() {
    const router = useRouter()
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [loadingDraft, setLoadingDraft] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [showDraftModal, setShowDraftModal] = useState(false)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<NoticeFormValues>({
        resolver: zodResolver(noticeSchema),
        defaultValues: {
            target: "Individual",
        }
    })

    // Watch the target field to conditionally enable/disable employee fields
    const targetValue = watch("target")
    const isIndividual = targetValue === "Individual"

    const onSubmit = async (data: NoticeFormValues) => {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append("title", data.title)

            // Only include employee data if target is "Individual"
            if (data.target === "Individual") {
                formData.append("employeeId", data.employeeId || "")
                formData.append("employeeName", data.employeeName || "")
                formData.append("position", data.position || "")
            } else {
                // Send empty/default values for non-individual targets
                formData.append("employeeId", "N/A")
                formData.append("employeeName", "N/A")
                formData.append("position", "N/A")
            }

            formData.append("noticeType", data.noticeType)
            formData.append("publishDate", data.publishDate)
            formData.append("target", JSON.stringify([data.target])) // Backend expects array
            formData.append("body", data.body || "")

            if (file) {
                formData.append("attachments", file)
            }

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/notices`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })

            setShowSuccessModal(true)
        } catch (error) {
            console.error("Error creating notice:", error)
            alert("Failed to create notice")
        } finally {
            setLoading(false)
        }
    }

    const handleSaveAsDraft = async () => {
        const data = watch() // Get all form data
        setLoadingDraft(true)
        try {
            const formData = new FormData()
            formData.append("title", data.title || "Untitled Notice")

            // Only include employee data if target is "Individual"
            if (data.target === "Individual") {
                formData.append("employeeId", data.employeeId || "")
                formData.append("employeeName", data.employeeName || "")
                formData.append("position", data.position || "")
            } else {
                formData.append("employeeId", "N/A")
                formData.append("employeeName", "N/A")
                formData.append("position", "N/A")
            }

            formData.append("noticeType", data.noticeType || "General / Company-Wide")
            formData.append("publishDate", data.publishDate || new Date().toISOString().split('T')[0])
            formData.append("target", JSON.stringify([data.target || "Individual"]))
            formData.append("body", data.body || "")
            formData.append("status", "Draft") // Set status as Draft

            if (file) {
                formData.append("attachments", file)
            }

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/notices`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })

            setShowDraftModal(true)
        } catch (error) {
            console.error("Error saving as draft:", error)
            alert("Failed to save as draft")
        } finally {
            setLoadingDraft(false)
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <Link
                    href="/notice-board"
                    className="flex items-center justify-center w-10 h-7 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                </Link>
                <h1 className="text-xl font-semibold text-gray-800">Create a Notice</h1>
            </div>

            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <div className="p-6 pb-4">
                    <h2 className="text-sm font-medium text-gray-700">Please fill in the details below</h2>
                </div>
                <div className="border-b border-gray-200"></div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6 pt-6">
                    {/* Target */}
                    <div className="bg-gray-100 p-4 rounded-lg">
                        <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">Target Department(s) or Individual</label>
                        <Select
                            options={[
                                { label: "Individual", value: "Individual" },
                                { label: "All Department", value: "All Department" },
                                { label: "Sales Team", value: "Sales Team" },
                                { label: "Finances", value: "Finances" },
                                { label: "Web Team", value: "Web Team" },
                                { label: "Database Team", value: "Database Team" },
                                { label: "Admin", value: "Admin" },
                                { label: "HR", value: "HR" },
                                { label: "Marketing Team", value: "Marketing Team" },
                            ]}
                            {...register("target")}
                            required
                            className="bg-white border-gray-200 text-blue-600"
                        />
                        {errors.target && <p className="text-xs text-red-500 mt-1">{errors.target.message}</p>}
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">Notice Title</label>
                        <Input {...register("title")} placeholder="Write the Title of Notice" required />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
                    </div>

                    {/* Employee Details Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">
                                Select Employee ID
                            </label>
                            <Select
                                options={[
                                    { label: "Select employee designation", value: "" },
                                    { label: "EMP-001", value: "EMP-001" },
                                    { label: "EMP-002", value: "EMP-002" },
                                    { label: "EMP-003", value: "EMP-003" },
                                    { label: "EMP-004", value: "EMP-004" },
                                ]}
                                value={watch("employeeId")}
                                {...register("employeeId")}
                                disabled={!isIndividual}
                                className={!isIndividual ? "opacity-50 cursor-not-allowed" : ""}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">
                                Employee Name
                            </label>
                            <Input
                                {...register("employeeName")}
                                placeholder="Enter employee full name"
                                required={isIndividual}
                                disabled={!isIndividual}
                                className={!isIndividual ? "opacity-50 cursor-not-allowed" : ""}
                            />
                            {errors.employeeName && <p className="text-xs text-red-500 mt-1">{errors.employeeName.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">
                                Position
                            </label>
                            <Input
                                {...register("position")}
                                placeholder="Select employee department"
                                required={isIndividual}
                                disabled={!isIndividual}
                                className={!isIndividual ? "opacity-50 cursor-not-allowed" : ""}
                            />
                            {errors.position && <p className="text-xs text-red-500 mt-1">{errors.position.message}</p>}
                        </div>
                    </div>

                    {/* Type & Date Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">Notice Type</label>
                            <Select
                                options={[
                                    { label: "Select Notice Type", value: "" },
                                    { label: "Warning / Disciplinary", value: "Warning / Disciplinary" },
                                    { label: "Performance Improvement", value: "Performance Improvement" },
                                    { label: "Appreciation / Recognition", value: "Appreciation / Recognition" },
                                    { label: "Attendance / Leave Issue", value: "Attendance / Leave Issue" },
                                    { label: "Payroll / Compensation", value: "Payroll / Compensation" },
                                    { label: "Contract / Role Update", value: "Contract / Role Update" },
                                    { label: "Advisory / Personal Reminder", value: "Advisory / Personal Reminder" },
                                ]}
                                value={watch("noticeType")}
                                {...register("noticeType")}
                                required
                            />
                            {errors.noticeType && <p className="text-xs text-red-500 mt-1">{errors.noticeType.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 before:content-['*'] before:mr-1 before:text-red-500">Publish Date</label>
                            <Input type="date" {...register("publishDate")} required />
                            {errors.publishDate && <p className="text-xs text-red-500 mt-1">{errors.publishDate.message}</p>}
                        </div>
                    </div>

                    {/* Body */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notice Body</label>
                        <textarea
                            {...register("body")}
                            className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Write the details about notice"
                        />
                    </div>

                    {/* File Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Upload Attachments (optional)</label>
                        <div className="border-2 border-dashed border-green-300 rounded-lg p-8 text-center bg-green-50/30">
                            <input
                                type="file"
                                id="file-upload"
                                className="hidden"
                                onChange={handleFileChange}
                                accept=".jpg,.png,.pdf"
                            />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center gap-2">
                                <Cloud className="w-8 h-8 text-green-500" />
                                <p className="text-sm text-gray-600">
                                    <span className="font-semibold text-green-600">Upload</span> nominee profile image or drag and drop.
                                </p>
                                <p className="text-xs text-gray-400">Accepted File Type: jpg, png</p>
                            </label>
                        </div>
                        {file && (
                            <div className="mt-4 flex items-center gap-2 bg-gray-100 p-2 rounded-md w-fit">
                                <FileText className="w-4 h-4 text-gray-500" />
                                <span className="text-sm text-gray-700">{file.name}</span>
                                <button type="button" onClick={() => setFile(null)} className="text-red-500 hover:text-red-700">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2 pt-6 border-t mt-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.back()}
                            className="rounded-full px-6 py-2 h-10 text-sm font-medium text-gray-600 border-gray-300 hover:bg-gray-50 hover:border-gray-400 bg-transparent"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleSaveAsDraft}
                            disabled={loadingDraft || loading}
                            className="rounded-full px-6 py-2 h-10 text-sm font-medium text-blue-600 border-blue-300 hover:bg-blue-50 hover:border-blue-400 bg-transparent"
                        >
                            {loadingDraft ? "Saving..." : "Save as Draft"}
                        </Button>
                        <Button
                            type="submit"
                            className="rounded-full px-6 py-2 h-10 text-sm font-medium bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transition-all"
                            disabled={loading}
                        >
                            {loading ? "Publishing..." : "Publish Notice"}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center space-y-4 shadow-xl">
                        <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>

                        <h3 className="text-xl font-semibold text-gray-900">Notice Published Successfully</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            Your notice "{watch("title")}" has been published and is now visible to all selected departments.
                        </p>

                        <div className="flex gap-2 justify-center pt-2">
                            <Button
                                variant="outline"
                                onClick={() => router.push("/notice-board")}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-cyan-600 border-cyan-200 hover:bg-cyan-50 hover:border-cyan-300 bg-transparent"
                            >
                                View Notice
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => router.push("/notice-board/create")}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-orange-500 border-orange-200 hover:bg-orange-50 hover:border-orange-300 bg-transparent"
                            >
                                + Create Another
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setShowSuccessModal(false)}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-gray-500 border-gray-200 hover:bg-gray-50 hover:border-gray-300 bg-transparent"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Draft Success Modal */}
            {showDraftModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center space-y-4 shadow-xl">
                        <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>

                        <h3 className="text-xl font-semibold text-gray-900">Draft Saved Successfully</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            Your notice "{watch("title") || "Untitled Notice"}" has been saved as draft.
                        </p>

                        <div className="flex gap-2 justify-center pt-2">
                            <Button
                                variant="outline"
                                onClick={() => router.push("/notice-board")}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-cyan-600 border-cyan-200 hover:bg-cyan-50 hover:border-cyan-300 bg-transparent"
                            >
                                View Notice
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => router.push("/notice-board/create")}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-orange-500 border-orange-200 hover:bg-orange-50 hover:border-orange-300 bg-transparent"
                            >
                                + Create Another
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setShowDraftModal(false)}
                                className="rounded-full px-4 py-2 h-9 text-sm font-medium text-gray-500 border-gray-200 hover:bg-gray-50 hover:border-gray-300 bg-transparent"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

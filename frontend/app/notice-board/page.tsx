"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import Link from "next/link"
import { Button } from "@/components/UI/Button"
import { Input } from "@/components/UI/Input"
import { Select } from "@/components/UI/Select"
import { Eye, Pencil, MoreVertical, Plus, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Switch } from "@/components/UI/Switch"

interface Notice {
    _id: string
    title: string
    noticeType: string
    target: string[]
    publishDate: string
    status: "Published" | "Unpublished" | "Draft"
}

export default function NoticeBoardPage() {
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState("")
    const [dateInputType, setDateInputType] = useState<"text" | "date">("text")
    const [publishDate, setPublishDate] = useState("")
    const [filterEmployee, setFilterEmployee] = useState("")
    const [filterDepartment, setFilterDepartment] = useState("")
    const [openDropdown, setOpenDropdown] = useState<string | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalNotices, setTotalNotices] = useState(0)
    const [stats, setStats] = useState({ published: 0, draft: 0 })
    const itemsPerPage = 10

    useEffect(() => {
        fetchNotices()
    }, [filterStatus, filterDepartment, filterEmployee, publishDate, currentPage])

    const fetchNotices = async () => {
        setLoading(true)
        try {
            // Build query parameters
            const params = new URLSearchParams()
            if (filterStatus) params.append('status', filterStatus)
            if (filterDepartment) params.append('department', filterDepartment)
            if (filterEmployee) params.append('employee', filterEmployee)
            if (publishDate) params.append('publishDate', publishDate)

            // Add pagination parameters
            params.append('page', currentPage.toString())
            params.append('limit', itemsPerPage.toString())

            const queryString = params.toString()
            const url = `${process.env.NEXT_PUBLIC_API_URL}/notices${queryString ? `?${queryString}` : ''}`

            const response = await axios.get(url)
            // Handle both paginated and non-paginated responses
            setNotices(response.data.notices || response.data)
            setTotalNotices(response.data.total || response.data.length)
            setStats({
                published: response.data.totalPublished || 0,
                draft: response.data.totalDraft || 0
            })
            setTotalPages(Math.ceil((response.data.total || response.data.length) / itemsPerPage))
        } catch (error) {
            console.error("Error fetching notices:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleStatusToggle = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === "Published" ? "Unpublished" : "Published"
        
        // Optimistic update for stats
        setStats(prev => {
            const newStats = { ...prev }
            
            // Decrement count for old status
            if (currentStatus === 'Published') newStats.published = Math.max(0, newStats.published - 1)
            else if (currentStatus === 'Draft') newStats.draft = Math.max(0, newStats.draft - 1)
            
            // Increment count for new status
            if (newStatus === 'Published') newStats.published++
            // else if (newStatus === 'Draft') newStats.draft++
            
            return newStats
        })

        try {
            await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/notices/${id}/status`,
                { status: newStatus }
            )
            // Optimistic update for notices list
            setNotices((prev) =>
                prev.map((n) => (n._id === id ? { ...n, status: newStatus } : n))
            )
        } catch (error) {
            console.error("Error updating status:", error)
            alert("Failed to update status")
            // Revert stats on error (optional, but good practice)
            fetchNotices() 
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Notice Management</h1>
                    <p className="text-sm text-green-600 mt-1">
                        Active Notices: <span className="font-bold">{stats.published}</span> |
                        <span className="text-orange-500 ml-2">Draft Notice: {stats.draft}</span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/notice-board/create">
                        <Button className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
                            <Plus className="w-4 h-4" /> Create Notice
                        </Button>
                    </Link>
                    <Button variant="outline" className="text-orange-500 border-orange-200">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.8382 2.50187C13.4519 1.88657 14.2848 1.54024 15.1538 1.53907C16.0228 1.53789 16.8567 1.88198 17.472 2.49562C18.0873 3.10927 18.4336 3.94221 18.4348 4.8112C18.436 5.6802 18.0919 6.51407 17.4782 7.12937L8.14197 16.4931C7.94526 16.6906 7.70698 16.8418 7.44447 16.9356L2.48322 18.7056C2.31592 18.7654 2.13508 18.7763 1.96178 18.7373C1.78848 18.6982 1.62985 18.6107 1.50437 18.4849C1.37888 18.3592 1.2917 18.2004 1.25299 18.027C1.21429 17.8536 1.22564 17.6728 1.28572 17.5056L3.06822 12.5519C3.16136 12.2931 3.3103 12.0579 3.50447 11.8631L12.8382 2.50187ZM16.5907 3.38187C16.4025 3.19344 16.1789 3.044 15.9327 2.94212C15.6866 2.84024 15.4228 2.78792 15.1565 2.78815C14.8901 2.78838 14.6264 2.84117 14.3804 2.94348C14.1345 3.04579 13.9112 3.19561 13.7232 3.38437L12.7457 4.36437L15.612 7.23062L16.5932 6.24687C16.7813 6.05865 16.9304 5.83521 17.0321 5.58932C17.1337 5.34343 17.1859 5.07993 17.1857 4.81385C17.1855 4.54778 17.1328 4.28436 17.0307 4.03866C16.9286 3.79295 16.7791 3.56977 16.5907 3.38187ZM14.7295 8.11562L11.8632 5.24937L4.38947 12.7456C4.32485 12.8107 4.27534 12.8892 4.24447 12.9756L2.68572 17.3056L7.02322 15.7581C7.11117 15.727 7.19104 15.6766 7.25697 15.6106L14.7295 8.11562ZM11.072 2.50062H1.87572C1.70996 2.50062 1.55099 2.56647 1.43378 2.68368C1.31657 2.80089 1.25072 2.95986 1.25072 3.12562C1.25072 3.29138 1.31657 3.45035 1.43378 3.56756C1.55099 3.68477 1.70996 3.75062 1.87572 3.75062H9.82572L11.072 2.50062ZM8.57947 5.00062H1.87572C1.70996 5.00062 1.55099 5.06647 1.43378 5.18368C1.31657 5.30089 1.25072 5.45986 1.25072 5.62562C1.25072 5.79138 1.31657 5.95035 1.43378 6.06756C1.55099 6.18477 1.70996 6.25062 1.87572 6.25062H7.33322L8.57947 5.00062ZM6.08822 7.50062H1.87572C1.70996 7.50062 1.55099 7.56647 1.43378 7.68368C1.31657 7.80089 1.25072 7.95986 1.25072 8.12562C1.25072 8.29138 1.31657 8.45035 1.43378 8.56756C1.55099 8.68477 1.70996 8.75062 1.87572 8.75062H4.84197L6.08822 7.50062Z" fill="#F59E0B" />
                        </svg>
                        All Draft Notice
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg">
                <span className="text-sm font-medium text-gray-900 ml-auto">Filter by:</span>
                <Select
                    options={[
                        { label: "Departments or individuals", value: "" },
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
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="w-60 bg-gray-50 border-gray-200"
                />
                <Input
                    placeholder="Employee Id or Name"
                    value={filterEmployee}
                    onChange={(e) => setFilterEmployee(e.target.value)}
                    className="w-48 bg-gray-50 border-gray-200"
                />
                <Select
                    options={[
                        { label: "Status", value: "" },
                        { label: "Published", value: "Published" },
                        { label: "Unpublished", value: "Unpublished" },
                        { label: "Draft", value: "Draft" },
                    ]}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-32 bg-gray-50 border-gray-200"
                />
                <div className="relative">
                    <Input
                        type={dateInputType}
                        placeholder="Published on"
                        value={publishDate}
                        onChange={(e) => setPublishDate(e.target.value)}
                        onFocus={() => setDateInputType("date")}
                        onBlur={() => {
                            if (!publishDate) setDateInputType("text")
                        }}
                        className="w-48 bg-gray-50 border-gray-200 text-sm pl-12"
                        style={{ colorScheme: 'light' }}
                    />
                    {!publishDate && dateInputType === "text" && (
                        <svg
                            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            width="18"
                            height="18"
                            viewBox="0 0 22 22"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path d="M17.4154 3.66927H15.582V2.7526C15.582 2.50949 15.4855 2.27633 15.3135 2.10442C15.1416 1.93251 14.9085 1.83594 14.6654 1.83594C14.4222 1.83594 14.1891 1.93251 14.0172 2.10442C13.8453 2.27633 13.7487 2.50949 13.7487 2.7526V3.66927H8.2487V2.7526C8.2487 2.50949 8.15212 2.27633 7.98021 2.10442C7.8083 1.93251 7.57515 1.83594 7.33203 1.83594C7.08892 1.83594 6.85576 1.93251 6.68385 2.10442C6.51194 2.27633 6.41536 2.50949 6.41536 2.7526V3.66927H4.58203C3.85269 3.66927 3.15321 3.959 2.63749 4.47473C2.12176 4.99045 1.83203 5.68993 1.83203 6.41927V17.4193C1.83203 18.1486 2.12176 18.8481 2.63749 19.3638C3.15321 19.8795 3.85269 20.1693 4.58203 20.1693H17.4154C18.1447 20.1693 18.8442 19.8795 19.3599 19.3638C19.8756 18.8481 20.1654 18.1486 20.1654 17.4193V6.41927C20.1654 5.68993 19.8756 4.99045 19.3599 4.47473C18.8442 3.959 18.1447 3.66927 17.4154 3.66927ZM18.332 17.4193C18.332 17.6624 18.2355 17.8955 18.0635 18.0675C17.8916 18.2394 17.6585 18.3359 17.4154 18.3359H4.58203C4.33892 18.3359 4.10576 18.2394 3.93385 18.0675C3.76194 17.8955 3.66536 17.6624 3.66536 17.4193V11.0026H18.332V17.4193ZM18.332 9.16927H3.66536V6.41927C3.66536 6.17616 3.76194 5.943 3.93385 5.77109C4.10576 5.59918 4.33892 5.5026 4.58203 5.5026H6.41536V6.41927C6.41536 6.66239 6.51194 6.89554 6.68385 7.06745C6.85576 7.23936 7.08892 7.33594 7.33203 7.33594C7.57515 7.33594 7.8083 7.23936 7.98021 7.06745C8.15212 6.89554 8.2487 6.66239 8.2487 6.41927V5.5026H13.7487V6.41927C13.7487 6.66239 13.8453 6.89554 14.0172 7.06745C14.1891 7.23936 14.4222 7.33594 14.6654 7.33594C14.9085 7.33594 15.1416 7.23936 15.3135 7.06745C15.4855 6.89554 15.582 6.66239 15.582 6.41927V5.5026H17.4154C17.6585 5.5026 17.8916 5.59918 18.0635 5.77109C18.2355 5.943 18.332 6.17616 18.332 6.41927V9.16927Z" fill="#8C92AF" />
                        </svg>
                    )}
                </div>
                <Button
                    variant="ghost"
                    className="text-blue-500 hover:text-blue-600"
                    onClick={() => {
                        setFilterStatus("")
                        setPublishDate("")
                        setDateInputType("text")
                        setFilterEmployee("")
                        setFilterDepartment("")
                    }}
                >
                    Reset Filters
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg border">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-700 font-medium border-b">
                        <tr>
                            <th className="p-4 w-10"><input type="checkbox" className="rounded border-gray-300" /></th>
                            <th className="p-4">Title</th>
                            <th className="p-4">Notice Type</th>
                            <th className="p-4">Departments/Individual</th>
                            <th className="p-4">Published On</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {loading ? (
                            <tr><td colSpan={7} className="p-8 text-center text-gray-500">Loading notices...</td></tr>
                        ) : notices.length === 0 ? (
                            <tr><td colSpan={7} className="p-8 text-center text-gray-500">No notices found.</td></tr>
                        ) : (
                            notices.map((notice) => (
                                <tr key={notice._id} className="hover:bg-gray-50 group">
                                    <td className="p-4"><input type="checkbox" className="rounded border-gray-300" /></td>
                                    <td className="p-4 font-medium text-gray-900">{notice.title}</td>
                                    <td className="p-4 text-gray-600">{notice.noticeType}</td>
                                    <td className="p-4">
                                        {notice.target.map((t, i) => (
                                            <span key={i} className={cn(
                                                "px-2 py-1 rounded text-xs font-medium",
                                                t === "All Department" ? "text-blue-600 bg-blue-50" :
                                                    t === "Individual" ? "text-cyan-600 bg-cyan-50" :
                                                        t === "HR" ? "text-red-600 bg-red-50" :
                                                            "text-orange-600 bg-orange-50"
                                            )}>{t}</span>
                                        ))}
                                    </td>
                                    <td className="p-4 text-gray-500">{new Date(notice.publishDate).toLocaleDateString()}</td>
                                    <td className="p-4">
                                        <span className={cn(
                                            "px-2 py-1 rounded text-xs font-medium inline-block",
                                            notice.status === "Published" ? "bg-green-100 text-green-700" :
                                                notice.status === "Draft" ? "bg-orange-100 text-orange-700" :
                                                    "bg-gray-100 text-gray-700"
                                        )}>{notice.status}</span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2 text-gray-400 relative">
                                            <button className="hover:text-gray-600"><Eye className="w-4 h-4" /></button>
                                            <button className="hover:text-gray-600"><Pencil className="w-4 h-4" /></button>
                                            <button
                                                className="hover:text-gray-600"
                                                onClick={() => setOpenDropdown(openDropdown === notice._id ? null : notice._id)}
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>

                                            {/* Dropdown Menu */}
                                            {openDropdown === notice._id && (
                                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                                    <div className="px-4 py-3 hover:bg-gray-50 flex items-center justify-between">
                                                        <span className="text-sm text-gray-700">
                                                            {notice.status === "Published" ? "Published" : "Unpublished"}
                                                        </span>
                                                        <Switch
                                                            checked={notice.status === "Published"}
                                                            onCheckedChange={() => {
                                                                handleStatusToggle(notice._id, notice.status)
                                                                setOpenDropdown(null)
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 p-4 border-t">
                        {/* Previous Button */}
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className={cn(
                                "p-2 rounded-full",
                                currentPage === 1 ? "text-gray-300 cursor-not-allowed" : "hover:bg-gray-100 text-gray-500"
                            )}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        {/* Page Numbers */}
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                            // Show first page, last page, current page, and pages around current
                            const showPage = page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)
                            const showEllipsis = (page === currentPage - 2 && currentPage > 3) || (page === currentPage + 2 && currentPage < totalPages - 2)

                            if (showEllipsis) {
                                return <span key={page} className="text-gray-400">...</span>
                            }

                            if (!showPage) return null

                            return (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={cn(
                                        "w-8 h-8 flex items-center justify-center rounded font-medium",
                                        currentPage === page
                                            ? "border border-blue-300 text-blue-600"
                                            : "hover:bg-gray-200 text-gray-600"
                                    )}
                                >
                                    {page}
                                </button>
                            )
                        })}

                        {/* Next Button */}
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className={cn(
                                "p-2 rounded-full rotate-180",
                                currentPage === totalPages ? "text-gray-300 cursor-not-allowed" : "hover:bg-gray-100 text-gray-500"
                            )}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

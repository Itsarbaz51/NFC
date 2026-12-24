"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from "react";

export default function EmployeesPage() {
    const [employees, setEmployees] = useState([]);
    const [codes, setCodes] = useState([]);
    const [selectedCodes, setSelectedCodes] = useState([]);
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        qrLimit: 20,
    });

    const [msg, setMsg] = useState("");
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const load = useCallback(async () => {
        try {
            setLoading(true);


            const [employeeResponse, qrResponse] = await Promise.all([
                fetch("/api/admin/employees"),
                fetch("/api/admin/qr"),
            ]);

            const employeeData = await employeeResponse.json();
            const qrData = await qrResponse.json();

            if (!employeeResponse.ok) {
                if (employeeResponse.status === 403) {
                    throw new Error("Forbidden: login with a SUPER_ADMIN account first.");
                }
                throw new Error(employeeData.error || "Unable to load employees");
            }

            if (!qrResponse.ok) {
                throw new Error(qrData.error || "Unable to load QR codes");
            }

            // Support both array and object API responses.
            const employeeList = Array.isArray(employeeData)
                ? employeeData
                : Array.isArray(employeeData.employees)
                    ? employeeData.employees
                    : Array.isArray(employeeData.data)
                        ? employeeData.data
                        : [];

            const qrList = Array.isArray(qrData)
                ? qrData
                : Array.isArray(qrData.qrCodes)
                    ? qrData.qrCodes
                    : Array.isArray(qrData.codes)
                        ? qrData.codes
                        : Array.isArray(qrData.data)
                            ? qrData.data
                            : [];

            setEmployees(employeeList);
            setCodes(qrList.filter((qr) => ["INACTIVE", "AVAILABLE"].includes(qr.status)));
        } catch (error) {
            console.error("Dashboard loading error:", error);
            setEmployees([]);
            setCodes([]);
            setMsg(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        load();
    }, [load]);

    async function create(e) {
        e.preventDefault();
        setCreating(true);
        setMsg("");


        try {
            const response = await fetch("/api/admin/employees", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...form,
                    qrLimit: Number(form.qrLimit),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 403) {
                    throw new Error("Forbidden: only SUPER_ADMIN can create employees.");
                }
                throw new Error(data.error || "Employee creation failed");
            }

            setMsg("Employee created successfully!");

            setForm({
                name: "",
                email: "",
                phone: "",
                password: "",
                qrLimit: 20,
            });

            await load();
        } catch (error) {
            setMsg(error.message);
        } finally {
            setCreating(false);
        }


    }

    async function assign(qrId, employeeId) {
        if (!employeeId) return;


        try {
            const response = await fetch("/api/admin/assign", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ qrId, employeeId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "QR assignment failed");
            }

            setMsg("QR assigned successfully!");
            await load();
        } catch (error) {
            setMsg(error.message);
        }


    }

    async function bulkAssign(employeeId) {
        if (!employeeId || !selectedCodes.length) return;
        try {
            const response = await fetch("/api/admin/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ qrIds: selectedCodes, employeeId }) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Bulk QR assignment failed");
            setMsg(`${data.count} QR codes assigned successfully!`);
            setSelectedCodes([]);
            await load();
        } catch (error) { setMsg(error.message); }
    }

    async function updateLimit(employeeId, qrLimit) {
        try {
            const response = await fetch("/api/admin/employees", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ employeeId, qrLimit }) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Unable to update QR limit");
            setMsg("Employee QR limit updated successfully!");
            await load();
        } catch (error) { setMsg(error.message); }
    }

    return (
        <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
            <div className="mx-auto max-w-6xl">
                <a href="/admin" className="text-sm font-bold text-indigo-600"      >
                    ← Dashboard
                </a>


                < h1 className="mt-4 text-3xl font-black" >
                    Employees & QR Assignment
                </h1 >

                {msg && (
                    <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-indigo-700">
                        {msg}
                    </p>
                )
                }

                <div className="mt-8 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
                    {/* Create Employee */}
                    <form
                        onSubmit={create}
                        className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
                    >
                        <h2 className="text-xl font-bold">Create Employee</h2>

                        <p className="mb-5 text-sm text-slate-500">
                            Set login credentials and activation quota.
                        </p>

                        {[
                            ["name", "Full Name", "text"],
                            ["email", "Email", "email"],
                            ["phone", "Phone Number", "tel"],
                            ["password", "Password", "password"],
                            ["qrLimit", "QR Limit", "number"],
                        ].map(([key, label, type]) => (
                            <label
                                key={key}
                                className="mb-3 block text-sm font-semibold"
                            >
                                {label}

                                <input
                                    required={key !== "phone"}
                                    type={type}
                                    min={key === "qrLimit" ? 1 : undefined}
                                    value={form[key]}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            [key]: e.target.value,
                                        })
                                    }
                                    className="mt-1 w-full rounded-lg border px-3 py-2"
                                />
                            </label>
                        ))}

                        <button
                            disabled={creating}
                            className="mt-2 w-full rounded-lg bg-indigo-600 py-3 font-bold text-white disabled:opacity-50"
                        >
                            {creating ? "Creating..." : "Create Employee"}
                        </button>
                    </form>

                    <div className="space-y-6">
                        {/* Employees */}
                        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                            <h2 className="text-xl font-bold">Employees</h2>

                            {loading ? (
                                <p className="mt-4 text-sm text-slate-500">
                                    Loading employees...
                                </p>
                            ) : employees.length === 0 ? (
                                <p className="mt-4 text-sm text-slate-500">
                                    No employees found.
                                </p>
                            ) : (
                                employees.map((employee) => (
                                    <div
                                        key={employee._id}
                                        className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 p-4"
                                    >
                                        <div>
                                            <b>{employee.name}</b>

                                            <p className="text-sm text-slate-500">
                                                {employee.email} · {employee.phone || "No phone"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-indigo-600">{employee.qrUsed || 0}/</span>
                                            <input type="number" min={employee.qrUsed || 1} defaultValue={employee.qrLimit || 1} onBlur={(e) => updateLimit(employee._id, e.target.value)} className="w-20 rounded-lg border px-2 py-1 font-bold text-indigo-600" title="Edit QR limit" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* QR Assignment */}
                        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                            <h2 className="text-xl font-bold">
                                Assign Available QR
                            </h2>

                            <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 p-3">
                                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={selectedCodes.length === codes.length && codes.length > 0} onChange={(e) => setSelectedCodes(e.target.checked ? codes.map((qr) => qr._id) : [])} /> Select all</label>
                                <span className="text-sm font-semibold">Selected: {selectedCodes.length}</span>
                                <select defaultValue="" onChange={(e) => bulkAssign(e.target.value)} className="ml-auto rounded-lg border px-2 py-2 text-sm">
                                    <option value="">Bulk assign to...</option>
                                    {employees.map((employee) => <option key={employee._id} value={employee._id} disabled={(employee.qrLimit || 0) - (employee.qrUsed || 0) < selectedCodes.length}>{employee.name} ({(employee.qrLimit || 0) - (employee.qrUsed || 0)} left)</option>)}
                                </select>
                            </div>

                            {loading ? (
                                <p className="mt-4 text-sm text-slate-500">
                                    Loading QR codes...
                                </p>
                            ) : codes.length === 0 ? (
                                <p className="mt-4 text-sm text-slate-500">
                                No inactive QR codes. Generate them from the dashboard.
                                </p>
                            ) : (
                                codes.map((qr) => (
                                    <div
                                        key={qr._id}
                                        className="mt-3 flex items-center justify-between gap-3 rounded-xl border p-3"
                                    >
                                        <input type="checkbox" checked={selectedCodes.includes(qr._id)} onChange={() => setSelectedCodes((current) => current.includes(qr._id) ? current.filter((id) => id !== qr._id) : [...current, qr._id])} />
                                        <div>
                                            <b>{qr.serial || "QR Code"}</b>

                                            <p className="max-w-48 truncate text-xs text-slate-500">
                                                {qr.token}
                                            </p>
                                        </div>

                                        <select
                                            defaultValue=""
                                            onChange={(e) =>
                                                assign(qr._id, e.target.value)
                                            }
                                            className="rounded-lg border px-2 py-2 text-sm"
                                        >
                                            <option value="">Assign to...</option>

                                            {employees.map((employee) => (
                                                <option
                                                    key={employee._id}
                                                    value={employee._id}
                                                >
                                                    {employee.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div >
        </main >


    );
}

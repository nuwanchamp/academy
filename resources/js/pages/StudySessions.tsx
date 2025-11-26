import {useEffect, useMemo, useState} from "react";
import PageHeading from "@/components/ui/PageHeading.tsx";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Badge} from "@/components/ui/badge.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Label} from "@/components/ui/label.tsx";
import {createStudySession, listStudySessions, StudySessionDTO, StudySessionPayload, updateStudySession} from "@/lib/scheduling.ts";
import {Textarea} from "@/components/ui/textarea.tsx";
import {AlertCircle, CalendarClock, MapPin, Users} from "lucide-react";
import axios from "axios";
import {Link, useSearchParams} from "react-router-dom";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {enrollStudent} from "@/lib/scheduling.ts";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table.tsx";

type FormState = Omit<StudySessionPayload, "recurrence">;

const defaultForm: FormState = {
    title: "",
    description: "",
    starts_at: "",
    ends_at: "",
    location: "",
    meeting_url: "",
    capacity: 4,
    timezone: "UTC",
    path_id: null,
    module_id: null,
    lesson_id: null,
};

const formatDateTime = (value: string | null | undefined) => {
    if (!value) return "—";
    const parsed = new Date(value.replace(" ", "T"));
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }
    return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(parsed);
};

const StudySessions = () => {
    const [sessions, setSessions] = useState<StudySessionDTO[]>([]);
    const [form, setForm] = useState<FormState>(defaultForm);
    const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchParams] = useSearchParams();
    const [selectedDate, setSelectedDate] = useState<string | null>(searchParams.get("date"));
    const [studentOptions, setStudentOptions] = useState<Array<{id: number; name: string}>>([]);
    const [selectedStudentForm, setSelectedStudentForm] = useState<string>("");
    const [formSelectedStudents, setFormSelectedStudents] = useState<string[]>([]);
    const [sessionSelectedStudents, setSessionSelectedStudents] = useState<Record<number, string[]>>({});
    const [enrollMessage, setEnrollMessage] = useState<string | null>(null);
    const [enrollError, setEnrollError] = useState<string | null>(null);
    const [isEnrolling, setIsEnrolling] = useState(false);

    useEffect(() => {
        const dateParam = searchParams.get("date");
        if (dateParam) {
            const start = `${dateParam}T15:00`;
            const end = `${dateParam}T16:00`;
            setForm((prev) => ({...prev, starts_at: start, ends_at: end}));
            setSelectedDate(dateParam);
        } else {
            setSelectedDate(null);
        }
    }, [searchParams]);

    const loadSessions = async () => {
        setIsLoading(true);
        try {
            const data = await listStudySessions();
            setSessions(data ?? []);
            setError(null);
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message ?? err.message : "Unable to load study sessions.";
            setError(message);
            setSessions([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadSessions();
    }, []);

    useEffect(() => {
        const loadStudents = async () => {
            try {
                const {data} = await axios.get<{data: Array<{id: number; first_name: string; last_name: string}>}>("/api/v1/students", {
                    params: {per_page: 50},
                });
                const mapped = (data?.data ?? []).map((item) => ({
                    id: item.id,
                    name: `${item.first_name} ${item.last_name}`,
                }));
                setStudentOptions(mapped);
            } catch (err) {
                // ignore for now
            }
        };
        loadStudents().then(() => {});
    }, []);

    const handleInput = (key: keyof FormState, value: string | number) => {
        setForm((prev) => ({...prev, [key]: value}));
    };

    const toPayloadDate = (value: string) => {
        if (!value) return value;
        if (value.includes("T")) {
            return `${value.replace("T", " ")}:00`;
        }
        return value;
    };

    const nextOccurrence = useMemo(() => {
        return sessions
            .flatMap((session) => session.occurrences ?? [])
            .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
    }, [sessions]);

    const totals = useMemo(() => {
        return sessions.reduce(
            (acc, session) => {
                acc.enrolled += session.enrolled_count;
                acc.waitlist += session.waitlist_count;
                return acc;
            },
            {enrolled: 0, waitlist: 0}
        );
    }, [sessions]);

    const occurrencesByDate = useMemo(() => {
        return sessions.reduce<Record<string, Array<{session: StudySessionDTO; starts_at: string; ends_at: string; status: string; id: number}>>>((acc, session) => {
            (session.occurrences ?? []).forEach((occurrence) => {
                const key = occurrence.starts_at.slice(0, 10);
                if (!acc[key]) acc[key] = [];
                acc[key].push({
                    session,
                    starts_at: occurrence.starts_at,
                    ends_at: occurrence.ends_at,
                    status: occurrence.status,
                    id: occurrence.id,
                });
            });
            return acc;
        }, {});
    }, [sessions]);

    const selectedDateKey = useMemo(() => {
        if (selectedDate) return selectedDate;
        const firstDate = Object.keys(occurrencesByDate)[0];
        return firstDate ?? null;
    }, [occurrencesByDate, selectedDate]);

    const resetForm = () => {
        const template = selectedDateKey
            ? {...defaultForm, starts_at: `${selectedDateKey}T09:00`, ends_at: `${selectedDateKey}T10:00`}
            : defaultForm;
        setForm(template);
        setEditingSessionId(null);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const payload: StudySessionPayload = {
                ...form,
                starts_at: toPayloadDate(form.starts_at),
                ends_at: toPayloadDate(form.ends_at),
                description: form.description || null,
                location: form.location || null,
                meeting_url: form.meeting_url || null,
                recurrence: null,
            };
            if (editingSessionId) {
                await updateStudySession(editingSessionId, payload);
            } else {
                await createStudySession(payload);
            }
            resetForm();
            await loadSessions();
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message ?? err.message : "Unable to save session.";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const dayPlan = useMemo(() => {
        if (!selectedDateKey) return [];
        return (occurrencesByDate[selectedDateKey] ?? []).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    }, [occurrencesByDate, selectedDateKey]);

    const formatDayLabel = (dateKey: string) => {
        const parsed = new Date(`${dateKey}T00:00:00`);
        return new Intl.DateTimeFormat(undefined, {weekday: "long", month: "long", day: "numeric", year: "numeric"}).format(parsed);
    };

    const toInputDateTime = (value: string) => {
        if (!value) return "";
        return value.includes("T") ? value.slice(0, 16) : value.replace(" ", "T").slice(0, 16);
    };

    const scrollToForm = () => {
        const formNode = document.getElementById("session-form");
        if (formNode && typeof formNode.scrollIntoView === "function") {
            formNode.scrollIntoView({behavior: "smooth", block: "start"});
        }
    };

    const handleEnrollStudent = async (sessionId: number, students: string[]) => {
        if (!students.length) return;
        setIsEnrolling(true);
        setEnrollMessage(null);
        setEnrollError(null);
        try {
            let enrolledCount = 0;
            for (const studentId of students) {
                try {
                    await enrollStudent(sessionId, Number(studentId));
                    enrolledCount += 1;
                } catch (innerErr) {
                    // stop on capacity errors
                    const message = axios.isAxiosError(innerErr)
                        ? innerErr.response?.data?.message ?? innerErr.message
                        : "Unable to enroll student.";
                    setEnrollError(message);
                    break;
                }
            }
            if (enrolledCount > 0) {
                setEnrollMessage(`Enrolled ${enrolledCount} student${enrolledCount > 1 ? "s" : ""}.`);
            }
            await loadSessions();
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message ?? err.message : "Unable to enroll student.";
            setEnrollError(message);
        } finally {
            setIsEnrolling(false);
        }
    };

    const handleSelectForEdit = (session: StudySessionDTO, starts_at: string, ends_at: string) => {
        setEditingSessionId(session.id);
        setForm({
            title: session.title,
            description: session.description ?? "",
            starts_at: toInputDateTime(starts_at),
            ends_at: toInputDateTime(ends_at),
            location: session.location ?? "",
            meeting_url: session.meeting_url ?? "",
            capacity: session.capacity,
            timezone: session.timezone ?? "UTC",
            path_id: session.path_id ?? null,
            module_id: session.module_id ?? null,
            lesson_id: session.lesson_id ?? null,
        });
        scrollToForm();
    };

    const startCreationForDate = () => {
        resetForm();
        scrollToForm();
    };

    useEffect(() => {
        const editId = searchParams.get("edit");
        if (!editId || sessions.length === 0) return;
        const session = sessions.find((s) => String(s.id) === editId);
        if (!session) return;
        const startsHint = searchParams.get("starts_at") ?? session.starts_at;
        const endsHint = searchParams.get("ends_at") ?? session.ends_at;
        setEditingSessionId(session.id);
        setForm({
            title: session.title,
            description: session.description ?? "",
            starts_at: toInputDateTime(startsHint),
            ends_at: toInputDateTime(endsHint),
            location: session.location ?? "",
            meeting_url: session.meeting_url ?? "",
            capacity: session.capacity,
            timezone: session.timezone ?? "UTC",
            path_id: session.path_id ?? null,
            module_id: session.module_id ?? null,
            lesson_id: session.lesson_id ?? null,
        });
        scrollToForm();
    }, [sessions, searchParams]);

    return (
        <div className="space-y-6">
            <PageHeading
                title="Study sessions"
                description="Plan small-group sessions, manage capacity, and keep families informed with reminders."
            />


            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background">
                    <CardHeader>
                        <CardTitle className="text-lg">Sessions</CardTitle>
                        <CardDescription>Total scheduled in your view</CardDescription>
                    </CardHeader>
                    <CardContent className="text-3xl font-semibold">{sessions.length}</CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Enrolled seats</CardTitle>
                        <CardDescription>Across all sessions</CardDescription>
                    </CardHeader>
                    <CardContent className="text-3xl font-semibold">{totals.enrolled}</CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Waitlist</CardTitle>
                        <CardDescription>Students waiting</CardDescription>
                    </CardHeader>
                    <CardContent className="text-3xl font-semibold">{totals.waitlist}</CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card id="session-form" className="lg:col-span-2 shadow-sm">
                    <CardHeader>
                        <CardTitle>{editingSessionId ? "Edit study session" : "Create a quick session"}</CardTitle>
                        <CardDescription>Set up a one-off or kickoff for a series. Times are stored in UTC.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" value={form.title} onChange={(e) => handleInput("title", e.target.value)} placeholder="Reading lab" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location">Location / Room</Label>
                            <Input id="location" value={form.location ?? ""} onChange={(e) => handleInput("location", e.target.value)} placeholder="Room 12" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="starts_at">Starts at</Label>
                            <Input id="starts_at" type="datetime-local" value={form.starts_at} onChange={(e) => handleInput("starts_at", e.target.value)} placeholder="2025-02-01 15:00" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ends_at">Ends at</Label>
                            <Input id="ends_at" type="datetime-local" value={form.ends_at} onChange={(e) => handleInput("ends_at", e.target.value)} placeholder="2025-02-01 16:00" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="capacity">Capacity</Label>
                            <Input id="capacity" type="number" min={1} max={50} value={form.capacity} onChange={(e) => handleInput("capacity", Number(e.target.value))} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="path_id">Path (optional)</Label>
                            <Input
                                id="path_id"
                                type="number"
                                min={1}
                                value={form.path_id ?? ""}
                                onChange={(e) => handleInput("path_id", e.target.value ? Number(e.target.value) : null)}
                                placeholder="Path ID"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="module_id">Module (optional)</Label>
                            <Input
                                id="module_id"
                                type="number"
                                min={1}
                                value={form.module_id ?? ""}
                                onChange={(e) => handleInput("module_id", e.target.value ? Number(e.target.value) : null)}
                                placeholder="Module ID"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lesson_id">Lesson (optional)</Label>
                            <Input
                                id="lesson_id"
                                type="number"
                                min={1}
                                value={form.lesson_id ?? ""}
                                onChange={(e) => handleInput("lesson_id", e.target.value ? Number(e.target.value) : null)}
                                placeholder="Lesson ID"
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" value={form.description ?? ""} onChange={(e) => handleInput("description", e.target.value)} placeholder="Small group comprehension support" />
                        </div>
                        <div className="md:col-span-2 flex flex-wrap items-start gap-3 rounded-md border border-dashed p-3">
                            <div className="space-y-1">
                                <Label htmlFor="enroll-student">Assign students</Label>
                                <Select
                                    value={selectedStudentForm}
                                    onValueChange={(value) => {
                                        setSelectedStudentForm(value);
                                        if (value && !formSelectedStudents.includes(value) && formSelectedStudents.length < (form.capacity || 1)) {
                                            setFormSelectedStudents((prev) => [...prev, value]);
                                        }
                                    }}
                                >
                                    <SelectTrigger id="enroll-student" className="w-64">
                                        <SelectValue placeholder="Select student" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {studentOptions.map((student) => (
                                            <SelectItem key={student.id} value={String(student.id)}>
                                                {student.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="text-xs text-muted-foreground">
                                    {formSelectedStudents.length}/{form.capacity || 1} selected
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {formSelectedStudents.map((studentId) => {
                                    const student = studentOptions.find((s) => String(s.id) === studentId);
                                    return (
                                        <Badge key={studentId} variant="secondary">
                                            {student?.name ?? studentId}
                                        </Badge>
                                    );
                                })}
                            </div>
                            <div className="space-y-1">
                                <Label className="text-sm text-muted-foreground">Enroll selected into</Label>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        isEnrolling ||
                                        !formSelectedStudents.length ||
                                        !editingSessionId ||
                                        formSelectedStudents.length > (form.capacity || 1)
                                    }
                                    onClick={() => editingSessionId && handleEnrollStudent(editingSessionId, formSelectedStudents)}
                                >
                                    {isEnrolling ? "Enrolling..." : "Enroll in this session"}
                                </Button>
                            </div>
                            {enrollMessage && <p className="text-xs text-green-600">{enrollMessage}</p>}
                            {enrollError && <p className="text-xs text-red-600">{enrollError}</p>}
                        </div>
                        <div className="md:col-span-2 flex items-center justify-between gap-3">
                            <div className="text-sm text-muted-foreground">
                                Next upcoming: {nextOccurrence ? formatDateTime(nextOccurrence.starts_at) : "No upcoming sessions"}
                            </div>
                            <div className="flex items-center gap-2">
                                {editingSessionId && (
                                    <Button variant="ghost" onClick={resetForm} type="button">
                                        Cancel edit
                                    </Button>
                                )}
                                <Button onClick={handleSubmit} disabled={isSubmitting || !form.title || !form.starts_at || !form.ends_at}>
                                    {isSubmitting ? "Saving…" : editingSessionId ? "Update session" : "Create session"}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Upcoming</CardTitle>
                        <CardDescription>Occurrences across your sessions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 max-h-[420px] overflow-auto">
                        {isLoading ? (
                            <p className="text-sm text-muted-foreground">Loading your study sessions…</p>
                        ) : sessions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No study sessions yet.</p>
                        ) : (
                            sessions
                                .flatMap((session) => (session.occurrences ?? []).map((occurrence) => ({session, occurrence})))
                                .sort((a, b) => a.occurrence.starts_at.localeCompare(b.occurrence.starts_at))
                                .map(({session, occurrence}) => (
                                    <div key={occurrence.id} className="rounded-lg border px-3 py-2">
                                        <div className="flex items-center justify-between">
                                            <div className="font-medium">{session.title}</div>
                                            <Badge variant={occurrence.status === "cancelled" ? "outline" : "secondary"}>
                                                {occurrence.status}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                            <CalendarClock className="h-4 w-4" />
                                            <span>{formatDateTime(occurrence.starts_at)}</span>
                                        </div>
                                        {(session.path || session.module || session.lesson) && (
                                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                {session.path && (
                                                    <Link to={`/paths/${session.path.id}`} className="underline text-primary">
                                                        Path: {session.path.title}
                                                    </Link>
                                                )}
                                                {session.module && (
                                                    <Link to={`/modules/${session.module.id}`} className="underline text-primary">
                                                        Module: {session.module.title}
                                                    </Link>
                                                )}
                                                {session.lesson && (
                                                    <Link to={`/lessons/${session.lesson.id}`} className="underline text-primary">
                                                        Lesson: {session.lesson.title}
                                                    </Link>
                                                )}
                                            </div>
                                        )}
                                        {(session.enrollments?.length ?? 0) > 0 && (
                                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                                {session.enrollments?.slice(0, 4).map((enrollment) => {
                                                    const name = enrollment.student
                                                        ? `${enrollment.student.preferred_name ?? enrollment.student.first_name} ${enrollment.student.last_name}`
                                                        : `Student #${enrollment.student_id}`;
                                                    return <Badge key={enrollment.id} variant="outline">{name}</Badge>;
                                                })}
                                                {(session.enrollments?.length ?? 0) > 4 && (
                                                    <Badge variant="outline">+{(session.enrollments?.length ?? 0) - 4} more</Badge>
                                                )}
                                            </div>
                                        )}
                                        {(session.path || session.module || session.lesson) && (
                                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                {session.path && <Badge variant="outline">Path: {session.path.title}</Badge>}
                                                {session.module && <Badge variant="outline">Module: {session.module.title}</Badge>}
                                                {session.lesson && <Badge variant="outline">Lesson: {session.lesson.title}</Badge>}
                                            </div>
                                        )}
                                        {session.location && (
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                <MapPin className="h-4 w-4" />
                                                <span>{session.location}</span>
                                            </div>
                                        )}
                                    </div>
                                ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {error && (
                <Card className="border-destructive/30 bg-destructive/5">
                    <CardContent className="flex items-center gap-3 py-4 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        <div>
                            <p className="font-medium">Unable to load study sessions</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {isLoading ? (
                <Card className="border-dashed">
                    <CardContent className="py-10 text-center text-muted-foreground">Loading your study sessions…</CardContent>
                </Card>
            ) : sessions.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="py-12 text-center">
                        <CardTitle className="text-lg">No study sessions yet</CardTitle>
                        <CardDescription>Use the quick form above to start scheduling.</CardDescription>
                    </CardContent>
                </Card>
            ) : (
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>All sessions</CardTitle>
                        <CardDescription>List of every study session with capacity and enrollment.</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Starts</TableHead>
                                    <TableHead>Ends</TableHead>
                                    <TableHead>Capacity</TableHead>
                                    <TableHead>Enrolled</TableHead>
                                    <TableHead>Students</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sessions.map((session) => (
                                    <TableRow key={session.id}>
                                        <TableCell className="font-medium">{session.title}</TableCell>
                                        <TableCell>
                                            <Badge variant={session.status === "cancelled" ? "outline" : "secondary"} className="uppercase">
                                                {session.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{formatDateTime(session.starts_at)}</TableCell>
                                        <TableCell>{formatDateTime(session.ends_at)}</TableCell>
                                        <TableCell>{session.capacity}</TableCell>
                                        <TableCell>
                                            {session.enrolled_count}/{session.capacity} <Badge variant="outline">Wait {session.waitlist_count}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {session.enrollments?.slice(0, 5).map((enrollment) => {
                                                    const student = enrollment.student;
                                                    const name = student
                                                        ? `${student.preferred_name ?? student.first_name} ${student.last_name}`
                                                        : `Student #${enrollment.student_id}`;
                                                    return <Badge key={enrollment.id} variant="outline">{name}</Badge>;
                                                })}
                                                {(session.enrollments?.length ?? 0) > 5 && (
                                                    <Badge variant="outline">+{(session.enrollments?.length ?? 0) - 5}</Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{session.location ?? "—"}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleSelectForEdit(session, session.starts_at, session.ends_at)}
                                                >
                                                    Edit
                                                </Button>
                                                {session.lesson && (
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link to={`/lessons/${session.lesson.id}`}>View lesson</Link>
                                                    </Button>
                                                )}
                                                {!session.lesson && session.module && (
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link to={`/modules/${session.module.id}`}>View module</Link>
                                                    </Button>
                                                )}
                                                <Select
                                                    value={(sessionSelectedStudents[session.id] ?? [])[0] ?? ""}
                                                    onValueChange={(value) => {
                                                        const maxCap = session.capacity || 1;
                                                        setSessionSelectedStudents((prev) => {
                                                            const current = prev[session.id] ?? [];
                                                            if (!value || current.includes(value) || current.length >= maxCap) return prev;
                                                            return {...prev, [session.id]: [...current, value]};
                                                        });
                                                    }}
                                                >
                                                    <SelectTrigger className="w-44">
                                                        <SelectValue placeholder="Assign student" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {studentOptions.map((student) => (
                                                            <SelectItem key={student.id} value={String(student.id)}>
                                                                {student.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    disabled={
                                                        isEnrolling ||
                                                        (sessionSelectedStudents[session.id]?.length ?? 0) === 0 ||
                                                        (sessionSelectedStudents[session.id]?.length ?? 0) > (session.capacity || 1)
                                                    }
                                                    onClick={() => handleEnrollStudent(session.id, sessionSelectedStudents[session.id] ?? [])}
                                                >
                                                    Enroll
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default StudySessions;

import {useMemo} from "react";
import {Link, useParams} from "react-router-dom";
import PageHeading from "@/components/ui/PageHeading.tsx";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card.tsx";
import {Badge} from "@/components/ui/badge.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import {Progress} from "@/components/ui/progress.tsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table.tsx";
import {cn} from "@/lib/utils.ts";
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    Clock3,
    FileText,
    Lightbulb,
    ListChecks,
    PlayCircle,
    Target,
    Users,
    Wand2,
} from "lucide-react";
import {useLesson} from "@/features/lessons/hooks/useLesson.ts";
import type {LessonDetail} from "@/features/lessons/types/lesson.ts";

const formatDate = (value?: string | null) => {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, {month: "long", day: "numeric", year: "numeric"}).format(parsed);
};

const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    const kb = Math.round(bytes / 1024);
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
};

export default function LessonView() {
    const {id} = useParams<{id: string}>();
    const {lesson, isLoading, error, reload} = useLesson(id);

    const lessonDetails = useMemo<LessonDetail>(() => {
        if (!lesson) {
            return {
                id: Number(id ?? 0),
                module_id: null,
                sequence_order: 0,
                title: "Lesson",
                summary: "",
                objectives: [],
                outcomes: [],
                body: "",
                instructions: "",
                materials: [],
                media_uploads: [],
                module: null,
                updated_at: null,
            };
        }
        return lesson;
    }, [lesson, id]);

    const moduleMeta = useMemo(() => lessonDetails.module ?? null, [lessonDetails.module]);

    const orderedLessons = useMemo(() => {
        if (!moduleMeta?.lessons) return [];
        return [...moduleMeta.lessons].sort((a, b) => a.sequence_order - b.sequence_order);
    }, [moduleMeta?.lessons]);

    const currentIndex = orderedLessons.findIndex((entry) => entry.id === lessonDetails.id);
    const previousLesson = currentIndex > 0 ? orderedLessons[currentIndex - 1] : undefined;
    const nextLesson =
        currentIndex >= 0 && currentIndex < orderedLessons.length - 1 ? orderedLessons[currentIndex + 1] : undefined;

    const summaryText = lessonDetails.summary || "No summary provided yet.";
    const statusText = moduleMeta?.status ?? "Draft";
    const duration = moduleMeta?.estimated_duration ?? "—";
    const attachmentCount = (lessonDetails.materials?.length ?? 0) + (lessonDetails.media_uploads?.length ?? 0);
    const objectiveCount = lessonDetails.objectives?.length ?? 0;
    const outcomeCount = lessonDetails.outcomes?.length ?? 0;
    const blueprintContent = lessonDetails.body?.trim();
    const instructionsContent = lessonDetails.instructions?.trim();
    const moduleLink = moduleMeta?.id ? `/modules/${moduleMeta.id}` : null;

    if (isLoading) {
        return (
            <Card className="bg-gradient-to-r from-primary/10 to-primary/20">
                <CardContent className="py-12 text-center text-primary">
                    <CardTitle>Loading lesson…</CardTitle>
                    <CardDescription>Fetching the latest details.</CardDescription>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="border-destructive/40 bg-destructive/5">
                <CardHeader>
                    <CardTitle className="text-destructive">Unable to load lesson</CardTitle>
                    <CardDescription>{error}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="outline" onClick={reload}>
                        Try again
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-8 text-primary">
            <Card className="overflow-hidden bg-gradient-to-r from-primary/10 via-primary/5 to-primary/20 border-none shadow-md">
                <CardContent className="flex flex-col gap-6 p-8 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-4">
                        <Badge variant="secondary" className="w-fit uppercase tracking-wide">
                            {lessonDetails.sequence_order ? `Lesson ${lessonDetails.sequence_order}` : "Lesson"}
                        </Badge>
                        <div className="space-y-3 text-primary">
                            <PageHeading
                                lead={moduleMeta ? `Module · ${moduleMeta.code}` : "Lesson"}
                                title={lessonDetails.title || "Lesson"}
                            />
                            <p className="max-w-2xl text-base text-muted-foreground">
                                {summaryText}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <span className="rounded-full bg-white/60 px-3 py-1 font-medium text-primary">
                                {statusText}
                            </span>
                            <span>Duration: <strong>{duration}</strong></span>
                            <Separator orientation="vertical" className="h-4 bg-white/70" />
                            <span>Updated {formatDate(lessonDetails.updated_at ?? moduleMeta?.updated_at ?? null)}</span>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 text-sm">
                        <Button size="lg">Edit lesson</Button>
                        {moduleLink ? (
                            <Button variant="outline" size="lg" className="gap-2" asChild>
                                <Link to={moduleLink}>
                                    <BookOpen className="size-4" />
                                    View module
                                </Link>
                            </Button>
                        ) : (
                            <Button variant="outline" size="lg" className="gap-2" disabled>
                                <BookOpen className="size-4" />
                                View module
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Learning outcomes & success criteria</CardTitle>
                        <CardDescription>Clarify what mastery looks like for this experience.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Target className="size-4 text-primary" />
                                <span className="text-sm font-semibold text-primary">Objectives</span>
                            </div>
                            {objectiveCount > 0 ? (
                                <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                                    {lessonDetails.objectives?.map((objective) => (
                                        <li key={objective} className="flex items-start gap-2">
                                            <span className="mt-1 size-1.5 flex-shrink-0 rounded-full bg-primary" />
                                            <span>{objective}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No objectives recorded yet.</p>
                            )}
                        </div>
                        <Separator />
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <ListChecks className="size-4 text-primary" />
                                <span className="text-sm font-semibold text-primary">Success criteria</span>
                            </div>
                            {outcomeCount > 0 ? (
                                <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                                    {lessonDetails.outcomes?.map((criteria) => (
                                        <li key={criteria} className="flex items-start gap-2">
                                            <span className="mt-1 size-1.5 flex-shrink-0 rounded-full bg-primary/70" />
                                            <span>{criteria}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No success criteria captured yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Lesson pulse</CardTitle>
                        <CardDescription>Quick signals pulled from the lesson content.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Readiness</span>
                                <span>{lesson ? 100 : 0}%</span>
                            </div>
                            <Progress value={lesson ? 100 : 0} />
                        </div>
                        <div className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2 text-primary">
                                <Users className="size-4" />
                                <span className="font-semibold">Assets attached</span>
                            </div>
                            <p className="mt-1 text-base text-primary">{attachmentCount}</p>
                            <p>Materials and uploads linked to this lesson.</p>
                        </div>
                        <div className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2 text-primary">
                                <Lightbulb className="size-4" />
                                <span className="font-semibold">Criteria tracked</span>
                            </div>
                            <p className="mt-1 text-base text-primary">{outcomeCount}</p>
                            <p>Distinct success criteria captured for facilitators.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Lesson content blueprint</CardTitle>
                    <CardDescription>High-level flow before diving into each segment.</CardDescription>
                </CardHeader>
                <CardContent>
                    {blueprintContent ? (
                        <div
                            className="space-y-3 text-sm leading-relaxed text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs"
                            dangerouslySetInnerHTML={{__html: blueprintContent}}
                        />
                    ) : (
                        <p className="text-sm text-muted-foreground">No body content provided for this lesson.</p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Facilitation instructions</CardTitle>
                    <CardDescription>Guidance that keeps delivery consistent across facilitators.</CardDescription>
                </CardHeader>
                <CardContent>
                    {instructionsContent ? (
                        <div
                            className="space-y-4 text-sm leading-relaxed text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs"
                            dangerouslySetInnerHTML={{__html: instructionsContent}}
                        />
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No facilitation notes added yet. Capture reminders, tone-setting cues, or scaffolds here.
                        </p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Instructional flow</CardTitle>
                    <CardDescription>Step-by-step guide to facilitate each part of the lesson.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div
                        className={cn(
                            "rounded-xl border border-border bg-card p-5 shadow-sm",
                        )}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    <Clock3 className="size-3.5" />
                                    {duration}
                                </div>
                                <h3 className="text-lg font-semibold text-primary">Lesson overview</h3>
                                <p className="text-sm text-muted-foreground">
                                    {summaryText}
                                </p>
                            </div>
                            <Badge variant="secondary" className="bg-muted/30 text-primary">
                                Segment 1
                            </Badge>
                        </div>
                        <div className="mt-4 space-y-4">
                            <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Facilitation steps
                                </h4>
                                {objectiveCount > 0 ? (
                                    <ol className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
                                        {lessonDetails.objectives?.map((step) => (
                                            <li key={step} className="flex items-start gap-2">
                                                <span className="mt-1 size-1.5 flex-shrink-0 rounded-full bg-primary" />
                                                <span>{step}</span>
                                            </li>
                                        ))}
                                    </ol>
                                ) : (
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        No detailed steps yet. Add objectives or use facilitation notes to outline the flow.
                                    </p>
                                )}
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Facilitator prompts
                                </h4>
                                {instructionsContent ? (
                                    <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                                        <li className="flex items-start gap-2">
                                            <PlayCircle className="mt-0.5 size-3 text-primary" />
                                            <span>Use the facilitation notes above to guide tone and pacing.</span>
                                        </li>
                                    </ul>
                                ) : (
                                    <p className="mt-2 text-sm text-muted-foreground">No prompts captured yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 xl:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Materials & media</CardTitle>
                        <CardDescription>Resources learners and facilitators need ready to go.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {attachmentCount > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Asset</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Usage</TableHead>
                                        <TableHead className="text-right">Download</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(lessonDetails.materials ?? []).map((attachment) => (
                                        <TableRow key={`material-${attachment.id ?? attachment.name}`}>
                                            <TableCell className="font-medium text-primary">{attachment.name}</TableCell>
                                            <TableCell>{attachment.file_type ?? "File"}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {attachment.external_url ? "External asset" : "Provided material"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {attachment.external_url ? (
                                                    <Button variant="ghost" size="sm" className="gap-2 text-primary" asChild>
                                                        <a href={attachment.external_url} target="_blank" rel="noopener noreferrer">
                                                            <FileText className="size-4" />
                                                            {formatFileSize(attachment.file_size_bytes)}
                                                        </a>
                                                    </Button>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">No download link</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(lessonDetails.media_uploads ?? []).map((upload) => (
                                        <TableRow key={`upload-${upload.id ?? upload.file_name}`}>
                                            <TableCell className="font-medium text-primary">{upload.file_name}</TableCell>
                                            <TableCell>{upload.mime_type ?? "Media"}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                Uploaded media asset
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className="text-xs text-muted-foreground">
                                                    {formatFileSize(upload.file_size_bytes)}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground">No materials uploaded for this lesson.</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Differentiation & supports</CardTitle>
                        <CardDescription>Optional scaffolds to personalise the experience.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-lg border border-dashed border-border p-4 space-y-2">
                            <div className="flex items-center gap-2">
                                <Wand2 className="size-4 text-primary" />
                                <span className="text-sm font-semibold text-primary">Supports</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                No differentiation strategies documented yet. Add notes to highlight adaptations or extensions.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Evidence & follow-up</CardTitle>
                    <CardDescription>Ensure data capture aligns with module competencies.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Instruments
                        </h4>
                        {attachmentCount > 0 ? (
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {(lessonDetails.materials ?? []).map((material) => (
                                    <li key={`instrument-${material.id ?? material.name}`} className="flex items-start gap-2">
                                        <ListChecks className="mt-0.5 size-3.5 text-primary" />
                                        <span>{material.name}</span>
                                    </li>
                                ))}
                                {(lessonDetails.media_uploads ?? []).map((upload) => (
                                    <li key={`instrument-upload-${upload.id ?? upload.file_name}`} className="flex items-start gap-2">
                                        <ListChecks className="mt-0.5 size-3.5 text-primary" />
                                        <span>{upload.file_name}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">No instruments linked.</p>
                        )}
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Expectations
                        </h4>
                        {outcomeCount > 0 ? (
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {lessonDetails.outcomes?.map((expectation) => (
                                    <li key={`expectation-${expectation}`} className="flex items-start gap-2">
                                        <AlertTriangle className="mt-0.5 size-3.5 text-destructive" />
                                        <span>{expectation}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">No follow-up expectations recorded.</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="flex flex-col gap-4 items-center justify-between text-center md:flex-row md:text-left">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Next in this module
                        </p>
                        <h3 className="text-lg font-semibold text-primary">
                            {nextLesson?.title ?? "No additional lessons"}
                        </h3>
                        <p className="text-sm text-muted-foreground max-w-xl">
                            {nextLesson ? "Continue the sequence to keep learners in flow." : "This lesson is the last one currently available in this module."}
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 md:flex-row">
                        {previousLesson ? (
                            <Button variant="ghost" className="gap-2" asChild>
                                <Link to={`/lessons/${previousLesson.id}`}>
                                    Back to previous lesson
                                </Link>
                            </Button>
                        ) : null}
                        {nextLesson ? (
                            <Button className="gap-2" asChild>
                                <Link to={`/lessons/${nextLesson.id}`}>
                                    Continue to next lesson
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        ) : (
                            <Button className="gap-2" disabled>
                                Continue to next lesson
                                <ArrowRight className="size-4" />
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

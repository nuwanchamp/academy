import type {LessonMaterial, LessonMediaUpload} from "@/features/modules/types/module";

export type LessonNavItem = {
    id: number;
    title: string;
    sequence_order: number;
};

export type LessonModuleSummary = {
    id: number;
    code: string;
    title: string;
    status?: string | null;
    estimated_duration?: string | null;
    updated_at?: string | null;
    lessons?: LessonNavItem[];
};

export type LessonDetail = {
    id: number;
    module_id?: number | null;
    sequence_order: number;
    title: string;
    summary?: string | null;
    objectives?: string[];
    body?: string | null;
    instructions?: string | null;
    outcomes?: string[];
    materials?: LessonMaterial[];
    media_uploads?: LessonMediaUpload[];
    module?: LessonModuleSummary | null;
    updated_at?: string | null;
};

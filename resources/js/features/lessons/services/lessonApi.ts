import api from "@/lib/api_client";
import type {LessonDetail} from "../types/lesson";

export async function fetchLesson(lessonId: string | number): Promise<LessonDetail> {
    const {data} = await api.get<{data: LessonDetail}>(`/lessons/${lessonId}`);
    return data.data;
}

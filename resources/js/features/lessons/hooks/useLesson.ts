import {useCallback, useEffect, useState} from "react";
import {fetchLesson} from "../services/lessonApi";
import type {LessonDetail} from "../types/lesson";

export function useLesson(lessonId?: string) {
    const [lesson, setLesson] = useState<LessonDetail | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [refreshIndex, setRefreshIndex] = useState(0);

    const load = useCallback(async () => {
        if (!lessonId) {
            setError("Lesson ID missing from the route.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await fetchLesson(lessonId);
            setLesson(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to load lesson.");
            setLesson(null);
        } finally {
            setIsLoading(false);
        }
    }, [lessonId, refreshIndex]);

    useEffect(() => {
        load().then(() => {});
    }, [load]);

    return {
        lesson,
        isLoading,
        error,
        reload: () => setRefreshIndex((prev) => prev + 1),
    };
}

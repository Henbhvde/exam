import { useMemo } from "react";

export default function useCourses(courses, search, category) {
  return useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(keyword) ||
        course.description.toLowerCase().includes(keyword) ||
        course.teacherName.toLowerCase().includes(keyword);
      const matchesCategory = category === "all" || course.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, category]);
}

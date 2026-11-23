'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CourseCard from '@/app/components/CourseCard';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

interface Instructor {
  id: number;
  name: string;
  email: string;
}

interface Course {
  id: number;
  slug: string;
  title: string;
  instructor: Instructor | null;
  description: string;
  thumbnailUrl?: string | null;
  topics: string[];
  isFree: boolean;
  price: number;
  currency: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${apiUrl}courses`, {
          method: 'GET',
        });

        if (!response.ok) {
          throw new Error(`Error al obtener cursos: ${response.status}`);
        }

        const result: Course[] = await response.json();
        setCourses(result);

        console.log(result);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error(err);
          setError('No pudimos cargar los cursos. Intentá de nuevo más tarde.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <main className="flex w-full flex-col">
      <section className="w-full text-white grid gap-10">
        <ul className="flex justify-end  gap-6 text-sm font-medium px-4 ">
          <li className="bg-greenIn cursor-pointer px-8 py-3 rounded-md transition duration-150 ">
            <Link href="/user/courses/creators/studio">Estudio de cursos</Link>
          </li>
          <li className="bg-greenIn cursor-pointer px-8 py-3 rounded-md transition duration-150">
            <Link href="/user/courses/favorites">Favoritos</Link>
          </li>
        </ul>

        {isLoading && (
          <p className="text-center text-neutral-400">Cargando cursos...</p>
        )}

        {!isLoading && error && (
          <p className="text-center text-red-400">{error}</p>
        )}

        {!isLoading && !error && courses.length === 0 && (
          <p className="text-center text-neutral-400">
            Todavía no hay cursos publicados.
          </p>
        )}

        {!isLoading && !error && courses.length > 0 && (
          <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} {...course} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

import React, { useState } from 'react';

const FilterByCourse: React.FC = () => {
  const Topic = [
    'Ahorro',
    'Acciones',
    'Economía personal',
    'Impuestos',
    'Principiante',
    'Con certificado',
    'Mejor valorados',
    'Novedades',
  ];

  const [topicFilters, setTopicFilters] = useState<boolean[]>(
    Array(Topic.length).fill(false),
  );

  const Duration = [
    '0-1 horas',
    '1-3 horas',
    '3-6 horas',
    '6-12 horas',
    '12-24 horas',
    'Más de 24 horas',
  ];

  const Price = ['De pago', 'Gratis'];

  return (
    <div className="bg-bgComponents h-full p-7 rounded-xl">
      <div>
        <h2 className="text-3xl font-bold pb-5">Filtrar por</h2>
        <div>
          <h3 className="text-2xl border-b-2 border-white font-bold">Tema</h3>
          <ul className="p-4 flex flex-col gap-4">
            {Topic.map((t, index) => (
              <div className="flex justify-between" key={t}>
                <li className="text-2xl">{t}</li>
                <button
                  onClick={() => {
                    const newFilters = [...topicFilters];
                    newFilters[index] = !newFilters[index];
                    setTopicFilters(newFilters);
                  }}
                  className={`w-8 h-8 rounded-full ${
                    topicFilters[index]
                      ? 'bg-greenIn circle-shadow-green'
                      : 'bg-redSpend circle-shadow-red'
                  }`}
                ></button>
              </div>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-2xl border-b-2 border-white font-bold">
            Duración
          </h3>
          <ul className="p-4 flex flex-col gap-4">
            {Duration.map((t, index) => (
              <div className="flex justify-between" key={t}>
                <li className="text-2xl">{t}</li>
                <div className="w-8 h-8 rounded-full bg-redSpend circle-shadow-red"></div>
              </div>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-2xl border-b-2 border-white font-bold">Precio</h3>
          <ul className="p-4 flex flex-col gap-4">
            {Price.map((t, index) => (
              <li className="p-1" key={t}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FilterByCourse;

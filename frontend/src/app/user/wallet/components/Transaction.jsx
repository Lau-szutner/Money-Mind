import React, { useState, useEffect } from 'react';
import {
  categorySpendData,
  categoryIncomeData,
  getCategoryLabel,
} from '@/app/utils/categories';
import { formatNumber, formatShortDate } from '@/app/utils/formatters';
import { useConfirmation } from '@/app/hooks/useConfirmation';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export const Transaction = ({
  title,
  description,
  category,
  photo,
  date,
  type,
  amount,
  token,
  id,
  isGoalContribution = false,
  onUpdate,
}) => {
  const [edit, setEdit] = useState(false);
  const [formError, setFormError] = useState('');
  const { confirm, dialog } = useConfirmation();
  const [transactionData, setTransactionData] = useState({
    title,
    description,
    category,
    photo,
    date,
    type,
    amount,
  });

  // 🛠️ Cuando edit se activa, restablece los valores con los actuales
  useEffect(() => {
    if (edit) {
      setTransactionData({
        title,
        description,
        category,
        photo,
        date: date ? new Date(date).toISOString().slice(0, 10) : '', // <-- aquí
        type,
        amount,
      });
    }
  }, [edit, title, description, category, photo, date, type, amount]);

  const handleChange = (e) => {
    setTransactionData({
      ...transactionData,
      [e.target.name]: e.target.value,
    });
  };

  const handleDelete = async () => {
    if (
      !(await confirm('¿Eliminar esta transacción?', {
        destructive: true,
        confirmLabel: 'Eliminar transacción',
      }))
    ) return;
    try {
      const response = await fetch(`${apiUrl}transactions/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, // Usar el token desde el estado
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Error al eliminar la transacción');
      }

      const result = await response.json();
      onUpdate();
      console.log('Respuesta del servidor:', result);
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault(); // Evita el comportamiento por defecto del formulario

    if (!token) {
      setFormError('No se encontró una sesión activa');
      return;
    }
    if (
      !Number.isFinite(Number(transactionData.amount)) ||
      Number(transactionData.amount) <= 0
    ) {
      setFormError('El monto debe ser mayor a 0');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}transactions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, // Usar el token desde el estado
        },
        body: JSON.stringify(transactionData),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Error al actualizar la transacción');
      }
      onUpdate();
      const result = await response.json();
      console.log('Respuesta del servidor:', result);
    } catch (error) {
      setFormError(error.message);
    }
  };

  return (
    <div>
      <div
        className={`flex flex-col gap-2 w-full justify-center items-center bg-[#D9D9D9] p-5  ${
          edit ? 'rounded-t-lg' : 'rounded-lg'
        }`}
        onClick={() => {
          if (!isGoalContribution) setEdit(!edit);
        }}
      >
        <div
          className={`flex justify-between w-full text-black ${
            isGoalContribution ? 'cursor-default' : 'cursor-pointer'
          }`}
        >
          <div className="flex">
            {isGoalContribution ? (
              <div
                aria-hidden="true"
                className="mr-5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-purple-600 font-bold text-white"
              >
                M
              </div>
            ) : (
              <img
                src={`/transactionIcons/${category}.svg`}
                alt=""
                className="w-10 mr-5 hidden md:block"
              />
            )}
            <div>
              <p className="font-bold">{title}</p>
              <p>{getCategoryLabel(category)}</p>
            </div>
          </div>
          <div className={`flex flex-col items-end`}>
            <p
              className={`font-bold ${
                type === 'expense' ? 'text-redSpend' : 'text-greenIn'
              }`}
            >
              {formatNumber(amount)}
            </p>
            {/* <p className="font-light">{description}</p> */}
            <p className="font-light">
              {date ? formatShortDate(date) : 'Sin fecha'}
            </p>
          </div>
        </div>
      </div>

      {edit && !isGoalContribution ? (
        <form
          className="w-full flex flex-col gap-2 h-full p-5 bg-[#323232] rounded-b-lg"
          onSubmit={handleUpdate}
        >
          {formError && (
            <p className="rounded border border-red-300 bg-red-50 p-2 text-center text-red-700">
              {formError}
            </p>
          )}
          <label htmlFor="title">
            <input
              type="text"
              name="title"
              placeholder="Título"
              value={transactionData.title}
              onChange={handleChange}
              className="p-2 border rounded text-black w-full bg-foreground"
            />
          </label>
          <textarea
            name="description"
            value={transactionData.description}
            onChange={(e) => {
              handleChange(e);
              e.target.style.height = 'auto'; // reset
              e.target.style.height = `${e.target.scrollHeight}px`; // ajusta al contenido
            }}
            className="p-2 border rounded text-black w-full min-h-20 bg-foreground overflow-hidden"
          />

          <label htmlFor="category" className="w-full">
            <select
              id="category"
              name="category"
              value={transactionData.category}
              onChange={handleChange}
              className="w-full h-10 text-black bg-foreground"
            >
              {type === 'income'
                ? categoryIncomeData.map((category, index) => (
                    <option value={category} key={index}>
                      {getCategoryLabel(category)}
                    </option>
                  ))
                : categorySpendData.map((category, index) => (
                    <option value={category} key={index}>
                      {getCategoryLabel(category)}
                    </option>
                  ))}
            </select>
          </label>

          <label htmlFor="date">
            <input
              type="date"
              className="p-2 border rounded text-black w-full bg-foreground"
              placeholder="Fecha"
              name="date"
              value={transactionData.date}
              onChange={handleChange}
            />
          </label>

          <input
            type="number"
            name="amount"
            value={transactionData.amount}
            onChange={handleChange}
            className="p-2 border rounded text-black bg-foreground"
          />
          <button type="submit" className="bg-green-500 rounded-md py-1 w-full">
            Guardar
          </button>

          <button
            type="button"
            className="bg-redSpend rounded-md py-1 w-full"
            onClick={handleDelete}
          >
            Eliminar transacción
          </button>
        </form>
      ) : (
        ''
      )}
      {dialog}
    </div>
  );
};

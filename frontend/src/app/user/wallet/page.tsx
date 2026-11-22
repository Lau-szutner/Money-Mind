'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import decodeToken from '@/app/utils/decodeToken.js';

// Components
import { Balance } from '@/app/user/wallet/components/Balance';
import { TransactionsList } from '@/app/user/wallet/components/TransactionsList';
import { Tracker } from '@/app/user/wallet/components/Tracker';
import { TransactionsPie } from '@/app/user/wallet/components/TransactionsPie';
import { Goals } from '@/app/user/wallet/components/Goals';
import { formatNumber } from '@/app/utils/formatters';

import Categories from '@/app/user/wallet/components/Categories';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

type Transaction = {
  id: string;
  type: 'income' | 'expense';
  amount: string;
  title: string;
  [key: string]: any; // Extra props permitidas
};

export default function Wallet() {
  const [user, setUser] = useState({
    id: null as string | null,
    token: null as string | null,
    isLoggedIn: false,
    authReady: false,
  });

  const [loading, setLoading] = useState(true);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [income, setIncome] = useState(0);
  const [spends, setSpends] = useState(0);
  const [balance, setBalance] = useState(0);
  const [monthlyGoalContributions, setMonthlyGoalContributions] = useState(0);

  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const savedMonth = Cookies.get('selectedMonth');
    if (savedMonth) return savedMonth;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const router = useRouter();

  // Validar token y obtener id
  useEffect(() => {
    const tokenData = decodeToken();
    if (!tokenData) {
      router.push('/login');
      return;
    }

    setUser({
      id: tokenData.id,
      token: tokenData.token,
      isLoggedIn: true,
      authReady: true,
    });
    setLoading(false);
  }, [router]);

  const fetchTransactions = useCallback(
    async (year?: number, month?: number) => {
      if (!user.token) return;

      if (year && month) {
        const monthString = `${year.toString().padStart(4, '0')}-${month
          .toString()
          .padStart(2, '0')}`;
        Cookies.set('selectedMonth', monthString, { expires: 30 });
      }

      try {
        setLoading(true);

        let url = `${apiUrl}transactions/filter-by-month`;

        if (year && month) {
          url += `?year=${year}&month=${month}`;
        }

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        if (!response.ok) {
          setTransactions([]);
          setIncome(0);
          setSpends(0);
          setBalance(0);
          return;
        }

        const data: Transaction[] = await response.json();

        setTransactions(data);

        const incomes = data.filter((item) => item.type === 'income');
        const totalIncome = incomes.reduce(
          (acc, item) => acc + parseFloat(item.amount),
          0,
        );

        const expenses = data.filter((item) => item.type === 'expense');
        const totalSpends = expenses.reduce(
          (acc, item) => acc + parseFloat(item.amount),
          0,
        );

        setIncome(totalIncome);
        setSpends(totalSpends);
        setBalance(totalIncome - totalSpends);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setLoading(false);
      }
    },
    [user.token],
  );

  // Cuando auth está listo y hay mes seleccionado, llamo fetch
  useEffect(() => {
    if (user.authReady && selectedMonth) {
      const [yearStr, monthStr] = selectedMonth.split('-');
      fetchTransactions(Number(yearStr), Number(monthStr));
    }
  }, [user.authReady, selectedMonth, fetchTransactions]);

  // Cambio de mes por Balance
  const handleDateSelected = (year: number, month: number) => {
    const monthStr = `${year.toString().padStart(4, '0')}-${month
      .toString()
      .padStart(2, '0')}`;
    setSelectedMonth(monthStr);
  };

  const handleMonthlyContributionsChange = useCallback((amount: number) => {
    setMonthlyGoalContributions(amount);
  }, []);

  if (loading) {
    return (
      <div className="h-full w-full grid place-items-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="grid place-items-center">
      <div className="w-full xl:w-10/12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 m-5">
          <div className="grid gap-5 h-fit">
            <Balance
              income={income}
              spends={spends}
              balance={formatNumber(balance)}
              monthlyGoalContributions={formatNumber(monthlyGoalContributions)}
              availableBalance={formatNumber(balance - monthlyGoalContributions)}
              onDateSelected={handleDateSelected}
              onTransactionAdded={() => {
                if (selectedMonth) {
                  const [yearStr, monthStr] = selectedMonth.split('-');
                  fetchTransactions(Number(yearStr), Number(monthStr));
                }
              }}
              month={selectedMonth}
            />
            <TransactionsList
              transactions={transactions}
              token={user.token || ''}
              refreshTransactions={() => {
                if (selectedMonth) {
                  const [yearStr, monthStr] = selectedMonth.split('-');
                  fetchTransactions(Number(yearStr), Number(monthStr));
                }
              }}
            />
          </div>
          <div className="grid gap-5 h-fit">
            <TransactionsPie transactions={transactions} totalIncome={income} />
            {/* <Tracker transactions={transactions} /> */}
          </div>
          <Goals
            month={selectedMonth}
            onMonthlyContributionsChange={handleMonthlyContributionsChange}
          />
        </div>
      </div>
    </div>
  );
}

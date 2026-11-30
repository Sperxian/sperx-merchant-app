"use client";

import DataTable from "@/src/components/shared/DataTable";
import LoyaltyTransactionActions from "./LoyaltyTransactionActions";
import { getMemberLoyaltyHistory } from "@/src/lib/api/member";
import { Shop } from "@/src/lib/types";
import { formatDateTime } from "@/src/lib/utils/date.utils";
import { MemberLoyaltyHistoryItem, MemberSummary } from "@/src/types/member";
import { createColumnHelper } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toastError } from "@/src/lib/toast";
import { formatNumber } from "@/src/lib/utils/numeric.utils";

type Props = {
  shop: Shop;
  memberId: string;
  memberSummary: MemberSummary;
  onMemberRefresh: () => Promise<void>;
};

const columnHelper = createColumnHelper<MemberLoyaltyHistoryItem>();

export default function LoyaltyTransactionsSection({
  shop,
  memberId,
  memberSummary,
  onMemberRefresh,
}: Props) {
  const pageSize = 20;
  const [page, setPage] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [transactions, setTransactions] = useState<MemberLoyaltyHistoryItem[]>(
    [],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionDate", {
        header: "Date",
        cell: (info) => formatDateTime(info.getValue()),
      }),
      ...(memberSummary.loyaltyProgram.type === "WALLET_BASED"
        ? [
            columnHelper.accessor("balance", {
              header: () => <div className="flex justify-end">Balance</div>,
              cell: (info) => {
                const balance = info.getValue();
                if (!balance) return <span />;

                return (
                  <div className="flex justify-end">
                    <span
                      className={
                        balance < 0
                          ? "font-medium text-red-600 dark:text-red-400"
                          : "font-medium text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {balance < 0 ? "-₱" : "₱"}
                      {formatNumber(Math.abs(balance) / 100)}
                    </span>
                  </div>
                );
              },
            }),
          ]
        : []),
      columnHelper.accessor("points", {
        header: () => <div className="flex justify-end">Points</div>,
        cell: (info) => (
          <div className="flex justify-end">
            <span>{info.getValue()}</span>
          </div>
        ),
      }),
      columnHelper.accessor("notes", {
        header: "Notes",
        cell: (info) => <span>{info.getValue()}</span>,
      }),
      columnHelper.accessor("reward", {
        header: "Reward",
        cell: (info) => <span>{info.getValue()?.name}</span>,
      }),
    ],
    [memberSummary.loyaltyProgram.type],
  );

  const refreshTransactions = useCallback(async () => {
    const data = await getMemberLoyaltyHistory(
      shop.id,
      memberId,
      page,
      pageSize,
    );

    setPage(data.page);
    setTotalRows(data.total);
    setTransactions(data.items);
  }, [shop.id, memberId, page]);

  useEffect(() => {
    const fetchTransactions = async () => {
      await refreshTransactions();
    };
    void fetchTransactions();
  }, [refreshTransactions]);

  const onRefresh = () => {
    void Promise.all([refreshTransactions(), onMemberRefresh()]).catch(
      toastError,
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-primary dark:text-primary-lighter">
            Activity
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Loyalty transactions
          </h2>
        </div>

        <LoyaltyTransactionActions
          memberId={memberId}
          memberSummary={memberSummary}
          onRefresh={onRefresh}
        />
      </div>

      <DataTable
        columns={columns}
        rows={transactions}
        page={page}
        pageSize={pageSize}
        totalRows={totalRows}
        onPageChange={setPage}
      />
    </section>
  );
}

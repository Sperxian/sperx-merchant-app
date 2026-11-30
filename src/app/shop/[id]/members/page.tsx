"use client";

import { useEffect, useMemo, useState } from "react";
import { useShop } from "../ShopContext";
import { createMember, getMembers } from "@/src/lib/api/member";
import { getLoyaltyPrograms } from "@/src/lib/api/loyalty";
import { createColumnHelper } from "@tanstack/react-table";
import { formatDateTime } from "@/src/lib/utils/date.utils";
import DataTable from "@/src/components/shared/DataTable";
import { PageHeading } from "@/src/components/shared/PageHeading";
import { CheckIcon, PlusIcon } from "lucide-react";
import { ActionButton } from "@/src/components/shared/ActionButton";
import { useRouter } from "next/navigation";
import { MemberLoyaltySummary } from "@/src/types/member";
import { LoyaltyProgram } from "@/src/types/loyalty";
import { Dialog } from "@/src/components/shared/Dialog";
import { toastError, toastSuccess } from "@/src/lib/toast";

const columnHelper = createColumnHelper<MemberLoyaltySummary>();

export default function MembersPage() {
  const shop = useShop();
  const router = useRouter();
  const [members, setMembers] = useState<MemberLoyaltySummary[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(20);
  const [totalRows, setTotalRows] = useState(0);
  const [loyaltyPrograms, setLoyaltyPrograms] = useState<LoyaltyProgram[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const columns = useMemo(
    () => [
      columnHelper.accessor("id", {
        header: "Member ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("points", {
        header: () => <div className="flex justify-end">Points</div>,
        cell: (info) => (
          <div className="flex justify-end">
            <span className="font-medium">{info.getValue()}</span>
          </div>
        ),
      }),
      columnHelper.accessor("identityId", {
        header: "Registered?",
        cell: (info) =>
          info.getValue() && (
            <div className="flex justify-center">
              <CheckIcon className="h-4 w-4 text-green-500" />
            </div>
          ),
      }),
      columnHelper.accessor("loyaltyProgramName", {
        header: "Loyalty Program",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("dateCreated", {
        header: "Date Started",
        cell: (info) => formatDateTime(info.getValue()),
      }),
      columnHelper.accessor("guestId", {
        header: "Guest ID",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
    ],
    [],
  );

  useEffect(() => {
    async function fetchMembers() {
      const data = await getMembers(shop.id, page, pageSize);

      setMembers(data.items);
      setTotalRows(data.total);
    }

    fetchMembers();
  }, [shop, page, pageSize]);

  useEffect(() => {
    async function fetchLoyaltyPrograms() {
      try {
        const programs = await getLoyaltyPrograms(shop.id);
        setLoyaltyPrograms(programs);
        setSelectedProgramId((current) => current || programs[0]?.id || "");
      } catch (error) {
        toastError(error);
      }
    }

    fetchLoyaltyPrograms();
  }, [shop.id]);

  const handleCreateMember = async () => {
    if (!selectedProgramId) {
      toastError(new Error("Please select a loyalty program."));
      return;
    }

    setIsCreating(true);
    try {
      await createMember(shop.id, selectedProgramId);
      toastSuccess("Member created successfully.");
      setIsCreateOpen(false);
      setPage(0);
      const data = await getMembers(shop.id, 0, pageSize);
      setMembers(data.items);
      setTotalRows(data.total);
    } catch (error) {
      toastError(error);
    } finally {
      setIsCreating(false);
    }
  };

  const onClickRow = (row: MemberLoyaltySummary) => {
    router.push(`/shop/${shop.id}/members/${row.id}`);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeading
        eyebrow="People"
        title="Members"
        description="Browse member profiles and their loyalty activity."
        action={
          <ActionButton
            onClick={() => setIsCreateOpen(true)}
            disabled={loyaltyPrograms.length === 0}
            className="w-fit rounded-xl px-4 py-2.5 text-sm"
          >
            <PlusIcon className="h-5 w-5" aria-hidden="true" />
            <span>Add New</span>
          </ActionButton>
        }
      />

      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Member"
        size="sm"
        fitContent
      >
        <div className="flex min-h-[260px] h-full flex-col justify-between gap-4 sm:min-h-0 sm:h-auto sm:justify-start">
          <label className="flex flex-col gap-2 text-sm font-medium">
            Loyalty Program
            <select
              value={selectedProgramId}
              onChange={(event) => setSelectedProgramId(event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-slate-800 dark:text-white"
            >
              {loyaltyPrograms.map((program) => (
                <option key={program.id} value={program.id}>{program.name}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="w-full rounded-xl border px-4 py-3 text-sm sm:w-auto sm:rounded-lg sm:py-2"
            >
              Cancel
            </button>
            <ActionButton
              type="button"
              onClick={handleCreateMember}
              disabled={isCreating || !selectedProgramId}
              className="w-full rounded-xl py-3 text-sm sm:w-auto sm:py-2"
            >
              {isCreating ? "Creating..." : "Create"}
            </ActionButton>
          </div>
        </div>
      </Dialog>

      <DataTable
        columns={columns}
        rows={members}
        page={page}
        pageSize={pageSize}
        totalRows={totalRows}
        onPageChange={(page) => setPage(page)}
        onClickRow={onClickRow}
      />
    </div>
  );
}

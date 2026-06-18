import * as React from "react";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  striped?: boolean;
  hoverable?: boolean;
  empty?: boolean;
  emptyText?: string;
}

function Table({
  striped = false,
  hoverable = false,
  empty = false,
  emptyText = "暂无数据",
  className,
  children,
  ...props
}: TableProps) {
  const tableRef = React.useRef<HTMLTableElement>(null);
  const [hasRows, setHasRows] = React.useState(false);

  React.useEffect(() => {
    if (tableRef.current) {
      const tbody = tableRef.current.querySelector("tbody");
      setHasRows(!!tbody && tbody.querySelectorAll("tr").length > 0);
    }
  }, [children]);

  const showEmpty = empty || !hasRows;

  return (
    <div className="relative w-full overflow-auto rounded-xl border border-gray-200">
      <table
        ref={tableRef}
        className={cn(
          "w-full text-sm text-left",
          striped && "[&>tbody>tr:nth-child(even)]:bg-gray-50",
          hoverable && "[&>tbody>tr]:hover:bg-primary-50/60 transition-colors",
          className
        )}
        {...props}
      >
        {children}
      </table>
      {showEmpty && (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <Inbox className="w-12 h-12 text-gray-300 mb-3" />
          <p className="text-gray-500 text-base">{emptyText}</p>
        </div>
      )}
    </div>
  );
}

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

TableHeader.displayName = "TableHeader";
function TableHeader({ className, children, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn("text-xs uppercase bg-gray-50 text-gray-600", className)}
      {...props}
    >
      {children}
    </thead>
  );
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

TableBody.displayName = "TableBody";
function TableBody({ className, children, ...props }: TableBodyProps) {
  return (
    <tbody className={cn("divide-y divide-gray-100", className)} {...props}>
      {children}
    </tbody>
  );
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {}

TableRow.displayName = "TableRow";
function TableRow({ className, children, ...props }: TableRowProps) {
  return (
    <tr
      className={cn("bg-white border-b border-gray-100 last:border-b-0", className)}
      {...props}
    >
      {children}
    </tr>
  );
}

interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {}

TableHead.displayName = "TableHead";
function TableHead({ className, children, ...props }: TableHeadProps) {
  return (
    <th
      className={cn(
        "px-4 py-3 font-semibold tracking-wider whitespace-nowrap",
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {}

TableCell.displayName = "TableCell";
function TableCell({ className, children, ...props }: TableCellProps) {
  return (
    <td
      className={cn("px-4 py-3 text-gray-700 whitespace-nowrap", className)}
      {...props}
    >
      {children}
    </td>
  );
}

export { TableHeader, TableBody, TableRow, TableHead, TableCell };
export default Table;

/* eslint-disable jsx-a11y/no-redundant-roles -- the explicit roles are the point: a stacked
   table changes `display`, and Safari/VoiceOver then drop the implicit table semantics. */
import * as React from "react"
import { cn } from "../../lib/utils"
import { table, tableClasses } from "../../recipes/table"

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  containerClassName?: string
  /** Below 40rem, render each row as a block of label/value pairs. Pair with `TableCell label`. */
  stack?: boolean
}

/*
 * Explicit ARIA table roles on every element of the family. They restate the
 * native semantics, so a regular table reads exactly the same — but `Table
 * stack` sets `display: block` on the table, rows and cells below 40rem, and
 * several engines (Safari/VoiceOver, older Chromium) drop the implicit table
 * semantics once a table element stops being `display: table*`. The explicit
 * roles keep "row 2 of 5, column Name" announcements working in stacked mode.
 * A `role` passed by the consumer still wins (spread after).
 */
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, stack, ...props }, ref) => (
    <div className={cn(tableClasses.container, containerClassName)}>
      <table
        role="table"
        className={cn(table(), stack && "sv-table--stack", className)}
        ref={ref}
        {...props}
      />
    </div>
  )
)
Table.displayName = "Table"

export interface TableHeaderProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {}

const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, ...props }, ref) => (
    <thead role="rowgroup" className={cn(tableClasses.head, className)} ref={ref} {...props} />
  )
)
TableHeader.displayName = "TableHeader"

export interface TableBodyProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {}

const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, ...props }, ref) => (
    <tbody role="rowgroup" className={cn(tableClasses.body, className)} ref={ref} {...props} />
  )
)
TableBody.displayName = "TableBody"

export interface TableFooterProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {}

const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ className, ...props }, ref) => (
    <tfoot role="rowgroup" className={cn(tableClasses.foot, className)} ref={ref} {...props} />
  )
)
TableFooter.displayName = "TableFooter"

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, ...props }, ref) => (
    <tr role="row" className={cn(tableClasses.row, className)} ref={ref} {...props} />
  )
)
TableRow.displayName = "TableRow"

export interface TableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {}

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, ...props }, ref) => (
    <th
      // A row header (`scope="row"`) is a rowheader; every other <th> in this
      // family is a column header (the TableHeader row).
      role={props.scope === "row" || props.scope === "rowgroup" ? "rowheader" : "columnheader"}
      className={cn(tableClasses.th, className)}
      ref={ref}
      {...props}
    />
  )
)
TableHead.displayName = "TableHead"

export interface TableCellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Column name shown before the value when the table is stacked (`Table stack`). */
  label?: string
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, label, ...props }, ref) => (
    <td
      // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role -- see file header
      role="cell"
      className={cn(tableClasses.td, className)}
      data-label={label}
      ref={ref}
      {...props}
    />
  )
)
TableCell.displayName = "TableCell"

export interface TableCaptionProps
  extends React.HTMLAttributes<HTMLTableCaptionElement> {}

const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  ({ className, ...props }, ref) => (
    <caption className={cn(tableClasses.caption, className)} ref={ref} {...props} />
  )
)
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
}

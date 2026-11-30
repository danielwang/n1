import { useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import { Archive, ArchiveRestore, FileDownload, MoreVertical, Pencil, Trash2 } from '../../components/ui/solar-icons';
import './history-menu.css';

type HistoryMenuProps = {
  title: string;
  archived: boolean;
  onRename: () => void;
  onMove: () => void;
  onDelete: () => void;
  onExport: () => void;
};

export function HistoryMenu({ title, archived, onRename, onMove, onDelete, onExport }: HistoryMenuProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const afterClose = useRef<(() => void) | undefined>();
  const [open, setOpen] = useState(false);
  const MoveIcon = archived ? ArchiveRestore : Archive;

  return <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
    <DropdownMenuTrigger asChild>
      <Button ref={trigger} size="icon" className="oc-history-menu-trigger" aria-label={`Actions for ${title}`}>
        <MoreVertical size={20} aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent container={trigger.current?.closest('dialog') ?? undefined} className="oc-card-actions-menu oc-history-menu"
      sideOffset={4} align="end" collisionPadding={8} onCloseAutoFocus={event => {
        const action = afterClose.current;
        afterClose.current = undefined;
        if (action) {
          event.preventDefault();
          trigger.current?.focus();
          action();
        }
      }}>
      <DropdownMenuItem onSelect={() => { afterClose.current = onRename; }}><Pencil size={20} aria-hidden="true" />Rename</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => { afterClose.current = onMove; }}><MoveIcon size={20} aria-hidden="true" />{archived ? 'Restore' : 'Archive'}</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => { afterClose.current = onDelete; }}><Trash2 size={20} aria-hidden="true" />Delete</DropdownMenuItem>
      <DropdownMenuItem onSelect={onExport}><FileDownload size={20} aria-hidden="true" />Export</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}

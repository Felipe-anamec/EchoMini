interface SidebarHeaderProps {
  title: string;
  actions?: React.ReactNode;
}

export const SidebarHeader = ({ title, actions }: SidebarHeaderProps) => {
  return (
    <div className="flex items-center justify-between h-12 pl-2 pr-1 app-drag-region">
      <p className="font-bold text-muted-foreground grow app-no-drag-region">
        {title}
      </p>
      {actions && (
        <div
          className="text-muted-foreground flex items-center justify-center app-no-drag-region"
        >
          {actions}
        </div>
      )}
    </div>
  );
};

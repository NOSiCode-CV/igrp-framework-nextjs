import { createElement, useState, useMemo, useCallback, useRef, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPIcon,
  type IGRPIconProps,
  IGRPIconObject,
  IGRPIconList,
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  Button,
  Input,
  Separator,
  TooltipProvider,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@igrp/igrp-framework-react-design-system';

const meta: Meta<IGRPIconProps> = {
  title: 'Components/Icons',
  component: IGRPIcon,
};

export default meta;

function IconGalleryComponent({ initialSearch = '' }: { initialSearch?: string }) {
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [loadingIcon, setLoadingIcon] = useState<string | null>(null);
  const [openDialogs, setOpenDialogs] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [search, setSearch] = useState(initialSearch);

  const iconsList = useMemo(() => IGRPIconObject, []);
  const filteredIcons = useMemo(() => {
    return iconsList.filter((icon) => icon.toLowerCase().includes(search.toLowerCase()));
  }, [iconsList, search]);

  const handleCopy = useCallback(async (iconName: string) => {
    try {
      await navigator.clipboard.writeText(iconName);
      setCopied(true);
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, []);

  const handleOpenIcon = (iconName: string) => {
    if (selectedIcon === iconName || loadingIcon) return;
    setLoadingIcon(iconName);

    setTimeout(() => {
      setSelectedIcon(iconName);
      setOpenDialogs((prev) => ({ ...prev, [iconName]: true }));
      setLoadingIcon(null);
    }, 300);
  };

  const highlightMatch = (name: string, query: string) => {
    if (!query) return name;
    const parts = name.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span
          key={index}
          className='bg-highlight text-highlight-foreground'
        >
          {part}
        </span>
      ) : (
        <span key={index}>{part}</span>
      ),
    );
  };

  useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

  return (
    <TooltipProvider>
      <div className='p-8 flex flex-col gap-4'>
        <div className='flex gap-8 items-center'>
          <h3 className='font-semibold text-xl'>Browse Lucide Icons</h3>
          <div className='relative flex-1'>
            <IGRPIcon
              iconName='Search'
              className='absolute left-3 top-1/2 transform -translate-y-1/2 size-5 text-muted-foreground'
              aria-hidden='true'
            />
            <Input
              type='text'
              placeholder='Search icons...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='pl-10 pr-10'
              aria-label='Search icons'
            />
            {search && (
              <Button
                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none hover:bg-transparent cursor-pointer'
                onClick={() => setSearch('')}
                aria-label='Clear search'
                variant='ghost'
                size='icon'
              >
                <IGRPIcon
                  iconName='X'
                  className='size-5'
                  aria-hidden='true'
                />
              </Button>
            )}
          </div>
        </div>

        <div className='text-sm text-muted-foreground'>
          Showing {filteredIcons.length} of {iconsList.length} icons
        </div>

        <Separator className='my-6' />

        <div className='grid grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-4 w-full'>
          {filteredIcons.length > 0 ? (
            filteredIcons.map((iconName) => (
              <AlertDialog
                key={iconName}
                open={openDialogs[iconName] || false}
                onOpenChange={(open) => {
                  if (!open) {
                    setOpenDialogs((prev) => ({ ...prev, [iconName]: false }));
                    setSelectedIcon(null);
                  }
                }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      aria-label={`View details for ${iconName}`}
                      variant='ghost'
                      size='icon'
                      onClick={() => handleOpenIcon(iconName)}
                      disabled={loadingIcon === iconName}
                      className="flex justify-center items-center p-0 mx-auto size-14 hover:bg-accent rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer [&_svg:not([class*='size-'])]:size-6"
                    >
                      {loadingIcon === iconName ? (
                        <IGRPIcon
                          iconName='Loader'
                          className='size-5 animate-spin'
                        />
                      ) : (
                        // A gallery shows EVERY icon, so it renders from the full
                        // component map (one static bundle). IGRPIcon lazy-loads
                        // one chunk per icon, which is right for a page's handful
                        // of runtime-named icons and wrong for all 1,700 at once.
                        createElement(IGRPIconList[iconName as keyof typeof IGRPIconList], {
                          size: 24,
                          'aria-hidden': true,
                        })
                      )}
                      <span className='sr-only'>{iconName}</span>
                    </Button>
                  </TooltipTrigger>
                  {selectedIcon !== iconName && loadingIcon !== iconName && (
                    <TooltipContent>{iconName}</TooltipContent>
                  )}
                </Tooltip>

                {selectedIcon === iconName && (
                  <AlertDialogContent className='p-4'>
                    <AlertDialogHeader className='flex justify-between items-center relative'>
                      <Button
                        size='icon'
                        variant='ghost'
                        onClick={() => setSelectedIcon(null)}
                        aria-label='Close'
                        className='absolute -top-1 -right-1 cursor-pointer'
                      >
                        <IGRPIcon
                          iconName='X'
                          className='size-5'
                          aria-hidden='true'
                        />
                      </Button>
                    </AlertDialogHeader>

                    <div className='flex gap-8 mt-3'>
                      <IGRPIcon
                        iconName={selectedIcon}
                        size='80'
                      />

                      <div className='flex gap-2 items-center'>
                        <h3 className='flex flex-wrap text-xl font-semibold'>
                          {highlightMatch(selectedIcon, search)}
                        </h3>
                        <Button
                          variant='outline'
                          onClick={() => handleCopy(selectedIcon)}
                          aria-label='Copy icon name'
                          className='cursor-pointer'
                        >
                          {copied ? (
                            <IGRPIcon
                              iconName='Check'
                              className='size-4 mr-1'
                            />
                          ) : (
                            <IGRPIcon
                              iconName='Copy'
                              className='size-4 mr-1'
                            />
                          )}
                        </Button>
                      </div>
                    </div>
                  </AlertDialogContent>
                )}
              </AlertDialog>
            ))
          ) : (
            <p className='col-span-6 text-center text-muted-foreground'>No icons found</p>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// The full gallery lazy-loads 2,000+ icons and took up to 60 s in test-storybook under load
// (record 57), so the runner skips it; IconGallerySearch tests the same component on one search.
export const IconGallery: StoryObj<IGRPIconProps> = {
  tags: ['!test'],
  render: () => <IconGalleryComponent />,
  args: {
    size: 24,
    color: 'black',
  },
};

export const IconGallerySearch: StoryObj<IGRPIconProps> = {
  render: () => <IconGalleryComponent initialSearch='arrow' />,
};

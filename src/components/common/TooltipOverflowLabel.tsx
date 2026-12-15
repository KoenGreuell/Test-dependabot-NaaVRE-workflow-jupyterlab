import { TypographyVariant } from '@mui/material/styles';
import React, { useEffect, useRef, useState } from 'react';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

export function TooltipOverflowLabel({
  label,
  variant,
  maxLines = 1
}: {
  label: string;
  variant?: TypographyVariant;
  maxLines?: number;
}) {
  const [isOverflowed, setIsOverflow] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return;
    }

    const checkOverflow = () => {
      setIsOverflow(
        maxLines > 1
          ? element.scrollHeight > element.clientHeight
          : element.scrollWidth > element.clientWidth
      );
    };

    checkOverflow();
    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, [label, maxLines]);

  return (
    <Tooltip
      title={label}
      disableHoverListener={!isOverflowed}
      placement="bottom"
      arrow
    >
      <Typography
        variant={variant}
        ref={ref}
        sx={{
          overflow: 'hidden',
          ...(maxLines > 1
            ? {
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: maxLines
              }
            : {
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis'
              })
        }}
      >
        {label}
      </Typography>
    </Tooltip>
  );
}

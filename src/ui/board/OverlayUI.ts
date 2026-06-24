import blessed from 'neo-blessed';
import type { Size } from '../../shared/size';

export type MessageType = 'info' | 'warning' | 'error' | 'success';

export type OverlayOptions = {
  title?: string;
  content?: string;
  footer?: string;
  type?: MessageType;
}

type MessageColors = {
  border: string;
  title: string;
  footer: string;
}

const MessageTypeColors: Record<MessageType, MessageColors> = {
  info: { border: 'cyan', title: 'blue', footer: 'cyan' },
  warning: { border: 'magenta', title: 'magenta', footer: 'gray' },
  error: { border: 'red', title: 'red', footer: 'cyan' },
  success: { border: 'green', title: 'green', footer: 'red' },
}

function createMessageOverlay(options: OverlayOptions, colors: MessageColors): string {
  const title = options.title
    ? `{bold}{${colors.title}-fg}${options.title}{/${colors.title}-fg}{/bold}\n\n`
    : "";
  const footer = options.footer
    ? `\n\n{${colors.footer}-fg}${options.footer}{/${colors.footer}-fg}`
    : "";

  return title + (options.content ?? "") + footer;
}

export function createOverlay(size: Size, parent: blessed.Widgets.Node, options: OverlayOptions): blessed.Widgets.BoxElement {
  const colors = MessageTypeColors[options.type ?? 'info'];
  return blessed.box({
    parent,
    top: 'center',
    left: 'center',
    width: size.width,
    height: size.height,
    content: createMessageOverlay(options, colors),
    align: 'center',
    valign: 'middle',
    border: { type: 'line' },
    style: { border: { fg: colors.border } },
    tags: true
  });
}

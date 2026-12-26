import type { CSSProperties, ReactElement } from 'react'
import type { IconType } from 'react-icons'
import { FaCalculator, FaCamera, FaChartLine, FaClone, FaDatabase, FaDocker, FaElevator, FaFileLines, FaHardDrive, FaJava, FaKeyboard, FaLayerGroup, FaLock, FaMagnifyingGlass, FaMicrochip, FaPython, FaReact, FaRegWindowMaximize, FaServer, FaTerminal, FaUsers, FaWhatsapp } from 'react-icons/fa6'
import type { Diagram, DiagramBlock, DiagramGroup, DiagramIcon, DiagramLink } from '../../data/diagrams'
import { localized } from '../../data/nav'
import type { Lang } from '../../lib/i18n'

const ICONS: Record<DiagramIcon, IconType> = {
  browser: FaRegWindowMaximize, terminal: FaTerminal, server: FaServer, database: FaDatabase, python: FaPython, java: FaJava, react: FaReact, camera: FaCamera,
  cpu: FaMicrochip, disk: FaHardDrive, keyboard: FaKeyboard, file: FaFileLines, lock: FaLock, chart: FaChartLine, users: FaUsers,
  phone: FaWhatsapp, docker: FaDocker, search: FaMagnifyingGlass, math: FaCalculator, layers: FaLayerGroup, cards: FaClone, elevator: FaElevator,
}

function Block({ block, lang }: { block: DiagramBlock; lang: Lang }): ReactElement {
  const tag = <span className="dg-tag">{localized(block.tag, lang)}</span>
  if ('steps' in block) {
    return (
      <div className="dg-card dg-card--wide">
        {tag}
        <ol className="dg-steps">
          {block.steps.map((s, i) => (
            <li key={i}><b>{localized(s.title, lang)}</b><strong>{localized(s.main, lang)}</strong>{s.sub && <small>{localized(s.sub, lang)}</small>}</li>
          ))}
        </ol>
      </div>
    )
  }
  if ('points' in block) {
    return (
      <div className="dg-card dg-card--wide">
        {tag}
        <ol className="dg-points">
          {block.points.map((x, i) => <li key={i}><strong>{localized(x.title, lang)}</strong><small>{localized(x.text, lang)}</small></li>)}
        </ol>
      </div>
    )
  }
  const Icon = block.icon && ICONS[block.icon]
  return (
    <div className="dg-card" data-warn={block.warn}>
      {tag}
      <div className="dg-head">
        {Icon && <span className="dg-icon" aria-hidden="true"><Icon /></span>}
        <div><strong>{localized(block.title, lang)}</strong>{block.sub && <small>{localized(block.sub, lang)}</small>}</div>
      </div>
      {block.lines && <ul>{block.lines.map((l, i) => <li key={i}>{localized(l, lang)}</li>)}</ul>}
      {block.note && <p className="dg-note">{localized(block.note, lang)}</p>}
    </div>
  )
}

function Row({ groups, lang }: { groups: DiagramGroup[]; lang: Lang }): ReactElement {
  return (
    <div className="dg-row">
      {groups.map((g) => (
        <section key={g.id} className="dg-group" data-accent={g.accent} data-next={g.next} style={{ '--span': g.span } as CSSProperties}>
          <h3>{localized(g.name, lang)}</h3>
          <div className="dg-blocks" data-two={g.twoColumns}>{g.blocks.map((b, i) => <Block key={i} block={b} lang={lang} />)}</div>
          {g.foot && <p className="dg-foot">{localized(g.foot, lang)}</p>}
        </section>
      ))}
    </div>
  )
}

/** Horizontal position inside a row, 0 to 1. */
function position(groups: DiagramGroup[], id: string, at = 0.5): number {
  const index = groups.findIndex((g) => g.id === id)
  const before = groups.slice(0, index).reduce((sum, g) => sum + g.span, 0)
  return (before + (groups[index]?.span ?? 0) * at) / 12
}

function Links({ diagram, lang }: { diagram: Diagram; lang: Lang }): ReactElement {
  const name = (id: string): string => {
    const group = [...diagram.top, ...diagram.bottom].find((g) => g.id === id)
    return group ? localized(group.name, lang) : id
  }
  return (
    <ul className="dg-links">
      {diagram.links.map((l: DiagramLink) => {
        const from = position(diagram.top, l.from, l.fromAt)
        const to = position(diagram.bottom, l.to, l.toAt)
        return (
          <li key={`${l.from}-${l.to}`} data-dashed={l.dashed} data-back={to < from} style={{ '--from': from, '--to': to } as CSSProperties}>
            <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
            <span><span className="dg-links__ends">{name(l.from)} → {name(l.to)}: </span>{localized(l.label, lang)}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** Stack and flow of one project: groups of parts, the arrows between them, and how a run goes step by step. */
export function ProjectDiagram({ diagram, title, lang }: { diagram: Diagram; title: string; lang: Lang }): ReactElement {
  const id = lang === 'id'
  const dashed = diagram.links.some((l) => l.dashed)
  const warn = [...diagram.top, ...diagram.bottom].some((g) => g.blocks.some((b) => 'warn' in b && b.warn))
  return (
    <figure className="dg">
      <figcaption>
        <p className="dg-title">{id ? `Arsitektur ${title}` : `${title} architecture`}</p>
        <p className="dg-subtitle">{localized(diagram.subtitle, lang)}</p>
        <ul className="dg-legend">
          <li><i aria-hidden="true" />{id ? 'Data / panggilan' : 'Data / calls'}</li>
          {dashed && <li data-dashed="true"><i aria-hidden="true" />{id ? 'Dijelaskan di bawah' : 'Explained below'}</li>}
          {warn && <li data-warn="true"><i aria-hidden="true" />{id ? 'Pengaman / ditolak' : 'Guarded / refused'}</li>}
        </ul>
      </figcaption>
      <Row groups={diagram.top} lang={lang} />
      <Links diagram={diagram} lang={lang} />
      <Row groups={diagram.bottom} lang={lang} />
      <p className="dg-footer">{localized(diagram.footer, lang)}</p>
    </figure>
  )
}

// Tela inicial: lançamentos alternando na faixa azul, marcas e categorias (igual ao app Android).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { type Produto } from './db'
import { t } from './i18n'

// Mesma sequência do catálogo do Windows.
export const MARCAS_INICIO = ['KNORR', 'WABCO', 'BENDIX', 'VARGA', 'KONGSBERG', 'HOLSET', 'SCANIA', 'ZF',
  'HALDEX', 'MERITOR', 'BOSCH', 'VOSS', 'BREX', 'MASTER', 'DIAFRAGMA', 'DIVERSOS']

const TEMPO_TROCA_MS = 6000
const CATEGORIAS_NA_INICIAL = 12

interface Props {
  lancamentos: Produto[]
  grupos: string[]
  foto: (codigo: string) => ReactNode
  onProduto: (codigo: string) => void
  onMarca: (marca: string) => void
  onGrupo: (grupo: string) => void
  onVerCategorias: () => void
}

export default function HomeInicio({ lancamentos, grupos, foto, onProduto, onMarca, onGrupo, onVerCategorias }: Props) {
  return (
    <div className="inicio">
      {lancamentos.length > 0 && <FaixaLancamentos itens={lancamentos} foto={foto} onProduto={onProduto} />}

      <h2 className="inicio-titulo">{t('inicio.marcas')}</h2>
      <div className="inicio-marcas">
        {MARCAS_INICIO.map(m => <button type="button" key={m} onClick={() => onMarca(m)}>{m}</button>)}
      </div>

      <div className="inicio-titulo-linha">
        <h2 className="inicio-titulo">{t('inicio.categorias')}</h2>
        <button type="button" className="inicio-ver" onClick={onVerCategorias}>{t('inicio.ver_todas')} →</button>
      </div>
      <div className="inicio-categorias">
        {grupos.slice(0, CATEGORIAS_NA_INICIAL).map(g => (
          <button type="button" key={g} onClick={() => onGrupo(g)}><span>{g}</span><i aria-hidden="true">›</i></button>
        ))}
      </div>
    </div>
  )
}

function FaixaLancamentos({ itens, foto, onProduto }: Pick<Props, 'foto' | 'onProduto'> & { itens: Produto[] }) {
  const trilho = useRef<HTMLDivElement>(null)
  const [indice, setIndice] = useState(0)
  const [parado, setParado] = useState(false)

  const irPara = (i: number) => {
    const el = trilho.current
    if (el) el.scrollTo({ left: i * el.clientWidth })
    setIndice(i)
  }

  // Avança sozinho; para enquanto a pessoa toca ou usa o teclado, e quando pede menos animação.
  useEffect(() => {
    if (parado || itens.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => irPara((indice + 1) % itens.length), TEMPO_TROCA_MS)
    return () => clearTimeout(timer)
  }, [indice, parado, itens.length])

  return (
    <section className="faixa" aria-roledescription="carousel" aria-label={t('tab.lancamentos')}
      onPointerEnter={e => e.pointerType === 'mouse' && setParado(true)}
      onPointerLeave={() => setParado(false)}
      onTouchStart={() => setParado(true)} onTouchEnd={() => setParado(false)} onTouchCancel={() => setParado(false)}
      onFocus={e => e.target.matches(':focus-visible') && setParado(true)} onBlur={() => setParado(false)}>
      <div className="faixa-trilho" ref={trilho}
        onScroll={e => {
          const el = e.currentTarget
          // só atualiza quando um item está encaixado, para não brigar com a animação
          const i = Math.round(el.scrollLeft / el.clientWidth)
          if (Math.abs(el.scrollLeft - i * el.clientWidth) < 2) setIndice(i)
        }}>
        {itens.map((p, i) => (
          <div className="faixa-item" key={p.codigo} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${itens.length}`}>
            <button type="button" onClick={() => onProduto(p.codigo)}>
              <span className="faixa-texto">
                <span className="faixa-selo">{t('inicio.lancamento')}</span>
                <strong>{p.codigo}</strong>
                <span className="faixa-nome">{p.nome}</span>
              </span>
              <span className="faixa-foto">{foto(p.codigo)}</span>
            </button>
          </div>
        ))}
      </div>
      <div className="faixa-bolinhas">
        {itens.map((p, i) => (
          <button type="button" key={p.codigo} aria-label={p.codigo} aria-current={i === indice} onClick={() => irPara(i)} />
        ))}
      </div>
    </section>
  )
}

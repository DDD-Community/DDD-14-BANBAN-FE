import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RichText } from './RichText'

describe('RichText', () => {
  it('**로 감싼 부분만 강조한다', () => {
    const { container } = render(
      <RichText value="“너무 많아서 **못 고름**”" emClassName="text-lime" />,
    )

    expect(screen.getByText('못 고름').tagName).toBe('EM')
    expect(container).toHaveTextContent('“너무 많아서 못 고름”')
  })

  it('강조가 여러 개여도 각각 감싼다', () => {
    render(<RichText value="**A** 그리고 **B**" emClassName="" />)

    expect(screen.getByText('A').tagName).toBe('EM')
    expect(screen.getByText('B').tagName).toBe('EM')
  })

  it('짝이 안 맞는 **는 글자 그대로 둔다', () => {
    const { container } = render(<RichText value="별 **2개" emClassName="" />)

    expect(container.querySelector('em')).toBeNull()
    expect(container).toHaveTextContent('별 **2개')
  })
})

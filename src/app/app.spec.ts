import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { App } from './app';
import { mensagemDeErro } from './core/erros';

describe('App', () => {
  it('cria o componente raiz', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('usa a mensagem padrao quando o erro nao e da API', () => {
    expect(mensagemDeErro(new Error('x'), 'padrao')).toBe('padrao');
  });
});

// Contato público, usado no topo, no rodapé e nos botões de todas as páginas.
export const email = 'guga.miler.santos@gmail.com';
export const whatsappNumber = '5591987652252';
export const defaultMessage =
  'Olá, Guga! Vi seu portfólio e queria conversar sobre um sistema para a minha operação.';
export const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;

export const social = [
  { icon: 'github', label: 'GitHub', url: 'https://github.com/gustavo-miler' },
  { icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/gustavo-miler' },
  { icon: 'x', label: 'X', url: 'https://x.com/gugamiler' },
] as const;

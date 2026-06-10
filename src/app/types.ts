export interface Prize {
  id: string;
  name: string;
  chance: number;
  image: string; // Base64 or URL
}

export const defaultPrizes: Prize[] = [
  { id: '1', name: '100 руб', chance: 40, image: 'https://images.unsplash.com/photo-1586974710160-55f48f417990?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb25leSUyMGNvaW4lMjBnb2xkfGVufDF8fHx8MTc4MTEyMjUxNHww&ixlib=rb-4.1.0&q=80&w=300&h=300' },
  { id: '2', name: '500 руб', chance: 25, image: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGFjayUyMG9mJTIwbW9uZXklMjBjYXNofGVufDF8fHx8MTc4MTEyMjUxOHww&ixlib=rb-4.1.0&q=80&w=300&h=300' },
  { id: '3', name: '1000 руб', chance: 15, image: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '4', name: 'iPhone', chance: 5, image: 'https://images.unsplash.com/photo-1598665119100-2610d384b0f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwcHJlbWl1bXxlbnwxfHx8fDE3ODExMjI1MTh8MA&ixlib=rb-4.1.0&q=80&w=300&h=300' },
  { id: '5', name: 'Ничего', chance: 15, image: 'https://images.unsplash.com/photo-1573376670329-0261ea9fde97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbXB0eSUyMHNhZCUyMGJveHxlbnwxfHx8fDE3ODExMjI1MTl8MA&ixlib=rb-4.1.0&q=80&w=300&h=300' },
];
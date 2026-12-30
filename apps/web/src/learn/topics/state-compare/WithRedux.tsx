import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { lines: [] as Line[] },
  reducers: {
    added(state, action: PayloadAction<string>) {
      // 직접 고치는 것처럼 보이지만 Immer가 새 객체로 바꿔 줍니다. 이 안에서만 되는 표현입니다.
      const line = state.lines.find((l) => l.name === action.payload);
      if (line) line.quantity += 1;
      else state.lines.push({ name: action.payload, quantity: 1 });
    },
  },
});

const store = configureStore({ reducer: { cart: cartSlice.reducer } });
type RootState = ReturnType<typeof store.getState>;
// 타입을 붙인 훅을 한 번 만들어 두면 쓰는 곳마다 적지 않아도 됩니다.
const useAppSelector = useSelector.withTypes<RootState>();
const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();

export default function WithRedux() {
  return (
    <Provider store={store}>
      <div className="stack" style={{ gap: 8 }}>
        <Buttons />
        <Count />
        <Lines />
        <Banner />
      </div>
    </Provider>
  );
}

function Buttons() {
  const dispatch = useAppDispatch();
  return <AddButtons onAdd={(name) => dispatch(cartSlice.actions.added(name))} />;
}
function Count() {
  return <KindCount count={useAppSelector((s) => kinds(s.cart.lines))} />;
}
function Lines() {
  return <CartLines lines={useAppSelector((s) => s.cart.lines)} />;
}

import * as d3 from 'd3';
import { useMemo, useState } from 'react';
import ChartDraw from './ChartDraw.jsx';

const Chart = ({ data }) => {
  const [ox, setOx] = useState('Объём');
  const [oy, setOy] = useState([true, false]);
  const [chartType, setChartType] = useState('Точечная диаграмма');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    const form = event.target;
    const nextOx = form.ox.value;
    const nextOy = [form.maxValue.checked, form.minValue.checked];
    const nextType = form.chartType.value;

    if (!nextOy[0] && !nextOy[1]) {
      setError('Выберите минимум и/или максимум по оси OY.');
      return;
    }

    setError('');
    setOx(nextOx);
    setOy(nextOy);
    setChartType(nextType);
  };

  const createArrGraph = (items, key) => {
    const grouped = d3.group(items, (item) => item[key]);
    const arr = [];

    for (const [labelX, group] of grouped) {
      const [minValue, maxValue] = d3.extent(group.map((item) => item['Стоимость']));
      arr.push({ labelX: String(labelX), values: [minValue, maxValue] });
    }

    return arr.sort((a, b) => Number(a.labelX) - Number(b.labelX));
  };

  const chartData = useMemo(() => createArrGraph(data, ox), [data, ox]);

  return (
    <>
      <h4>Визуализация</h4>
      <form className="chart-form" onSubmit={handleSubmit}>
        <p>Значение по оси OX:</p>
        <div>
          <input type="radio" name="ox" value="Объём" defaultChecked={ox === 'Объём'} />
          Объём
          <br />
          <input type="radio" name="ox" value="Мощность" defaultChecked={ox === 'Мощность'} />
          Мощность
        </div>

        <p>Значение по оси OY (Стоимость):</p>
        <div>
          <input type="checkbox" name="minValue" defaultChecked={oy[1]} />
          Минимум
          <br />
          <input type="checkbox" name="maxValue" defaultChecked={oy[0]} />
          Максимум
        </div>

        <p>Тип диаграммы:</p>
        <div>
          <select name="chartType" defaultValue={chartType}>
            <option>Точечная диаграмма</option>
            <option>Столбчатая диаграмма</option>
          </select>
        </div>

        <p>
          <button type="submit">Построить</button>
        </p>
      </form>

      {error && <p className="chart-error">{error}</p>}

      {!error && <ChartDraw data={chartData} oy={oy} chartType={chartType} xLabel={ox} />}
    </>
  );
};

export default Chart;

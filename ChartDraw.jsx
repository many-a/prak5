import * as d3 from 'd3';
import { useEffect, useMemo, useRef } from 'react';

const ChartDraw = ({ data, oy, chartType, xLabel }) => {
  const chartRef = useRef(null);

  const margin = { top: 10, right: 20, bottom: 90, left: 60 };
  const width = 860;
  const height = 420;

  const boundsWidth = width - margin.left - margin.right;
  const boundsHeight = height - margin.top - margin.bottom;

  const selectedIndexes = useMemo(() => {
    const indexes = [];
    if (oy[1]) indexes.push(0);
    if (oy[0]) indexes.push(1);
    return indexes;
  }, [oy]);

  const yRange = useMemo(() => {
    if (!data.length || !selectedIndexes.length) {
      return [0, 1];
    }

    const values = data.flatMap((item) => selectedIndexes.map((index) => item.values[index]));
    const [minValue, maxValue] = d3.extent(values);

    if (minValue === maxValue) {
      return [minValue * 0.9, maxValue * 1.1 + 1];
    }

    return [minValue * 0.9, maxValue * 1.1];
  }, [data, selectedIndexes]);

  const scaleX = useMemo(() => {
    return d3
      .scaleBand()
      .domain(data.map((item) => item.labelX))
      .range([0, boundsWidth])
      .padding(0.2);
  }, [data, boundsWidth]);

  const scaleY = useMemo(() => {
    return d3.scaleLinear().domain(yRange).range([boundsHeight, 0]).nice();
  }, [yRange, boundsHeight]);

  useEffect(() => {
    const svg = d3.select(chartRef.current);
    svg.selectAll('*').remove();

    svg
      .append('rect')
      .attr('x', margin.left)
      .attr('y', margin.top)
      .attr('width', boundsWidth)
      .attr('height', boundsHeight)
      .style('fill', '#f2f4f7');

    if (!data.length || !selectedIndexes.length) {
      return;
    }

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${height - margin.bottom})`)
      .call(d3.axisBottom(scaleX))
      .selectAll('text')
      .style('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em')
      .attr('transform', 'rotate(-30)');

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`)
      .call(d3.axisLeft(scaleY));

    svg
      .append('text')
      .attr('x', margin.left + boundsWidth / 2)
      .attr('y', height - 10)
      .attr('text-anchor', 'middle')
      .text(xLabel);

    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(margin.top + boundsHeight / 2))
      .attr('y', 16)
      .attr('text-anchor', 'middle')
      .text('Стоимость');

    const colors = ['#1f77b4', '#d62728'];

    if (chartType === 'Точечная диаграмма') {
      selectedIndexes.forEach((index, order) => {
        svg
          .selectAll(`.dot-${index}`)
          .data(data)
          .enter()
          .append('circle')
          .attr('r', 5)
          .attr('cx', (item) => scaleX(item.labelX) + scaleX.bandwidth() / 2)
          .attr('cy', (item) => scaleY(item.values[index]))
          .attr('transform', `translate(${margin.left}, ${margin.top})`)
          .style('fill', colors[order]);
      });
    } else {
      const barWidth = scaleX.bandwidth() / selectedIndexes.length;

      selectedIndexes.forEach((index, order) => {
        svg
          .selectAll(`.bar-${index}`)
          .data(data)
          .enter()
          .append('rect')
          .attr('x', (item) => scaleX(item.labelX) + order * barWidth)
          .attr('y', (item) => scaleY(item.values[index]))
          .attr('width', barWidth)
          .attr('height', (item) => boundsHeight - scaleY(item.values[index]))
          .attr('transform', `translate(${margin.left}, ${margin.top})`)
          .style('fill', colors[order]);
      });
    }
  }, [data, selectedIndexes, scaleX, scaleY, chartType, xLabel, boundsHeight, boundsWidth]);

  return <svg ref={chartRef} />;
};

export default ChartDraw;

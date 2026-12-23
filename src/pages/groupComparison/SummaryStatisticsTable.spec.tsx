import * as React from 'react';
import { mount } from 'enzyme';
import { toBoxPlotData } from 'shared/components/plots/BoxScatterPlot';
import { IAxisLogScaleParams } from 'shared/components/plots/PlotsTabUtils';
import { SummaryStatisticsTable } from './SummaryStatisticsTable';

function getRows(groups: number[][], logScale?: IAxisLogScaleParams) {
    const labels = groups.map((values, i) => `Group ${i + 1}`);
    const boxes = toBoxPlotData(
        groups.map((values, i) => ({
            label: labels[i],
            median: 0,
            data: values.map((value, j) => ({ value, sampleId: `${i}_${j}` })),
        })),
        undefined,
        undefined,
        logScale
    );
    return mount(<SummaryStatisticsTable data={boxes} labels={labels} />)
        .find('tbody tr')
        .map(row => row.find('td').map(cell => cell.text()));
}

describe('SummaryStatisticsTable', () => {
    it('separates outliers from the highest and lowest other values', () => {
        // q1 = 12 and q3 = 17, so the whiskers end at 4.5 and 24.5
        expect(
            getRows([[-20, 11, 12, 13, 14, 15, 16, 17, 18, 19, 60]])
        ).toEqual([
            ['Maximum outlier', '60'],
            ['Maximum (q4)', '19'],
            ['75% (q3)', '17'],
            ['Median', '15'],
            ['25% (q1)', '12'],
            ['Minimum (q0)', '11'],
            ['Minimum outlier', '-20'],
        ]);
    });

    it('leaves out the outlier rows when there are no outliers', () => {
        expect(getRows([[1, 2, 3, 4]])).toEqual([
            ['Maximum (q4)', '4'],
            ['75% (q3)', '3'],
            ['Median', '2.5'],
            ['25% (q1)', '1'],
            ['Minimum (q0)', '1'],
        ]);
    });

    it('does not report the most common value as an outlier when q1 equals q3', () => {
        expect(getRows([[0, 0, 0, 0, 0, 0, 0, 0, 5, 23]])).toEqual([
            ['Maximum outlier', '23'],
            ['Maximum (q4)', '0'],
            ['75% (q3)', '0'],
            ['Median', '0'],
            ['25% (q1)', '0'],
            ['Minimum (q0)', '0'],
        ]);
    });

    it('shows a dash for a group without outliers next to a group with one', () => {
        const rows = getRows([
            [1, 2, 3, 4],
            [1, 2, 3, 4, 100],
        ]);
        expect(rows[0]).toEqual(['Maximum outlier', '-', '100']);
        expect(rows[1]).toEqual(['Maximum (q4)', '4', '4']);
        expect(rows[rows.length - 1]).toEqual(['Minimum (q0)', '1', '1']);
    });

    it('shows log values when the plot uses a log scale', () => {
        const rows = getRows([[2, 4, 8, 16, 2 ** 20]], {
            label: 'log2',
            fLogScale: x => Math.log2(x),
            fInvLogScale: x => 2 ** x,
        });
        expect(rows[0]).toEqual(['Maximum outlier', '20']);
        expect(rows[1]).toEqual(['Maximum (q4)', '4']);
    });
});

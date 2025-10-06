/* eslint-disable @typescript-eslint/no-unused-vars */

import {ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {Validators} from '@angular/forms';
import {
  AppConfigService,
  GeneralDataEntryConfig,
  GeneralODataTableName,
  GridColumnDataTypes,
  HttpHeaderNames,
  OdataHttpHeaders,
} from 'fararu-common-lib';

interface UnitModelInterface {
  id: number;
  unitCode: string;
  unitName: string;
  description: string;
}

@Component({
  selector: 'app-sample',
  templateUrl: './sample.component.html',
  styleUrl: './sample.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SampleComponent implements OnInit {

  readonly ODataEntity = 'ManufacturerModel';
  readonly ODataTable: string = GeneralODataTableName;

  oDataHttpHeaders: OdataHttpHeaders = {
    [HttpHeaderNames.FETCH_REASON]: '0',
  };
  oDataServer: string;
  config!: GeneralDataEntryConfig<ManufacturerDataType>;

  constructor(
    private _appConfigService: AppConfigService,
    private _cdr: ChangeDetectorRef
  ) {
    this.oDataServer = this._appConfigService.config.api.baseUrl;
  }

  ngOnInit(): void {
    this.config = {
      formConfig: {
        manufacturerCode: {
          label: 'کد',
          formConfig: {
            type: 'textbox',
            inputType: 'string',
            maxlength: 10,
            validators: [
              {
                name: 'required',
                validator: Validators.required,
              },
            ],
          },
        },
        manufacturerName: {
          label: 'نام',
          formConfig: {
            type: 'textbox',
            maxlength: 30,
            disabled2: {
              dependencies: ['manufacturerCode'],
              setup: (currentValues, previousValues) => {
                if (currentValues.manufacturerCode) return false;
                else return true;
              },
            },
            validators: [
              {
                name: 'required',
                validator: Validators.required,
              },
            ],
          },
        },
        dlCode: {
          label: 'کد تفصیل',
          formConfig: {
            type: 'textbox',
            inputType: 'number',
            maxlength: 10,
          },
          listConfig: {
            dataType: GridColumnDataTypes.STRING,
          },
        },
        manufacturerCode2: {
          label: 'کد ثانویه',
          formConfig: {
            type: 'textbox',
            inputType: 'string',
            maxlength: 3,
            dynamicConfig: {
              dependencies: ['dlCode'],
              setup: (currentValues, previousValues, config) => {
                if (currentValues.dlCode)
                  config.validators = [
                    {name: 'required', validator: Validators.required},
                  ];
                else config.validators = [];
                return config;
              },
            },
          },
          listConfig: {
            dataType: GridColumnDataTypes.STRING,
          },
        },
        description: {
          label: 'توضیحات',
          formConfig: {
            type: 'textbox',
            inputType: 'string',
            columnWidth: 12,
            conditionalValue(userTouchedField) {
              return {
                dependencies: [
                  'manufacturerName',
                  'manufacturerCode',
                  'dlCode',
                ],
                setup: (currentValues, previousValues) => {
                  let description = '';
                  if (currentValues.manufacturerCode)
                    description += `${currentValues.manufacturerCode} `;
                  if (currentValues.manufacturerName)
                    description += `${currentValues.manufacturerName} `;
                  if (currentValues.dlCode)
                    description += `( کد تفضیل ${currentValues.dlCode})`;
                  return description;
                },
              };
            },
          },
          listConfig: {
            visible: false,
          },
        },
      },
    };
    this._cdr.detectChanges()
  }
}

type ManufacturerDataType = {
  manufacturerCode: string;
  manufacturerName: string;
  dlCode: number;
  manufacturerCode2: string;
  description: string;
};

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

type UnitModelType = {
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

  readonly ODataEntity = 'UnitModel';
  readonly ODataTable: string = GeneralODataTableName;

  oDataHttpHeaders: OdataHttpHeaders = {
    [HttpHeaderNames.FETCH_REASON]: '0',
  };
  oDataServer: string;
  config!: GeneralDataEntryConfig<Partial<UnitModelType>>;

  constructor(
    private _appConfigService: AppConfigService,
    private _cdr: ChangeDetectorRef
  ) {
    this.oDataServer = this._appConfigService.config.api.baseUrl;
  }

  ngOnInit(): void {
    this.config = {
      formConfig: {
        unitCode: {
          label: 'کد واحد',
          formConfig: {
            type: 'textbox',
            inputType: 'string',
            maxlength: 9,
            validators: [
              {name: 'required', validator: Validators.required},
            ],
          },
          listConfig: {
            dataType: GridColumnDataTypes.STRING,
          },
        },
        unitName: {
          label: 'نام واحد',
          formConfig: {
            type: 'textbox',
            inputType: 'string',
            maxlength: 50,
            disabled2: {
              dependencies: ['unitCode'],
              setup: (currentValues) => {
                return !currentValues.unitCode;
              },
            },
            validators: [
              {name: 'required', validator: Validators.required},
            ],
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
                dependencies: ['unitCode', 'unitName'],
                setup: (currentValues, previousValues) => {
                  if (userTouchedField) return currentValues.description;
                  const {unitCode, unitName} = currentValues;
                  if (unitCode && unitName) {
                    return `${unitCode} - ${unitName}`;
                  }
                  return '';
                },
              };
            },
          },
          listConfig: {
            visible: false
          },
        },
      },
    };

    this._cdr.detectChanges();
  }

}

import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  HostListener,
  ViewChild,
} from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { timer, map, Observable } from 'rxjs';
import { Locations, Participants } from '../services/enums/GuideProgramm';
import { IAdvantages } from '../services/interfaces/IAdvantages';

export type ContentFolder = 'guide' | 'programm';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    NgxMaskDirective,
    AsyncPipe,
  ],
  providers: [
    provideNgxMask(),
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.scss',
})
export class AppComponent {
  @ViewChild('participantsField')
  private _participantsField!: ElementRef<HTMLElement>;

  readonly iconBaseUrl: string = '/images/';
  readonly contentBaseUrl: string = '/images/content/';
  readonly guideFolder: ContentFolder = 'guide';
  readonly programmFolder: ContentFolder = 'programm';
  private _locationTouched: boolean = false;
  private _participantsTouched: boolean = false;
  private _isClicker: boolean = true;
  participantsOpen: boolean = false;
  companyName: string = 'РумТибет';
  clickerValue: number = 0;
  currentDateTime$: Observable<string> = timer(0, 1000).pipe(
    map(() => {
      const currentTme: Date = new Date();
      return currentTme.toLocaleString();
    })
  );
  locations: Locations[] = [...Object.values(Locations)];
  selectedLocation: Locations | null = null;
  selectedParticipants: Participants[] = [];
  participants: Participants[] = [...Object.values(Participants)];
  advantages: IAdvantages[] = [
    {
      id: 0,
      imageName: 'guideMan-icon',
      title: 'Опытный гид',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
    {
      id: 1,
      imageName: 'shield-icon',
      title: 'Безопасный поход',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
    {
      id: 2,
      imageName: 'priceTag-icon',
      title: 'Лояльные цены',
      description:
        'Для современного мира базовый вектор развития предполагает независимые способы реализации соответствующих условий активизации.',
    },
  ];
  searchForm: FormGroup<{ date: FormControl<string | null> }> = new FormGroup({
    date: new FormControl<string | null>(null, [
      Validators.required,
      validDateValidator,
    ]),
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.participantsOpen) return;
    const field: HTMLElement | undefined = this._participantsField?.nativeElement;

    if (field && !field.contains(event.target as Node)) {
      this.participantsOpen = false;
      this._participantsTouched = true;
    }
  }

  private get isLocationEmpty(): boolean {
    const v: unknown = this.selectedLocation;
    if (v == null) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === 'string') return v.trim() === '';
    return false;
  }

  get participantsLabel(): string {
    return this.selectedParticipants.join(', ');
  }

  get isFormValid(): boolean {
    return (
      this.searchForm.valid &&
      !this.isLocationEmpty &&
      Array.isArray(this.selectedParticipants) &&
      this.selectedParticipants.length > 0
    );
  }

  get isDateInvalid(): boolean {
    const c: FormControl<string | null> = this.searchForm.controls.date;
    return c.invalid && (c.dirty || c.touched);
  }

  get isLocationInvalid(): boolean {
    return this.isLocationEmpty && this._locationTouched;
  }

  get isParticipantsInvalid(): boolean {
    return (
      (!Array.isArray(this.selectedParticipants) ||
        this.selectedParticipants.length === 0) &&
      this._participantsTouched
    );
  }

  get clickerDateBtnContent(): string {
    return this._isClicker ? 'дату' : 'кликер';
  }

  iconUrl(name: string): string {
    return `${this.iconBaseUrl}${name}.svg`;
  }

  contentIconUrl(name: string, subfolder: string = ''): string {
    const prefix: string = subfolder ? `${subfolder}/` : '';
    return `${this.contentBaseUrl}${prefix}${name}.svg`;
  }

  contentImageUrl(name: string, subfolder: ContentFolder): string {
    return `${this.contentBaseUrl}${subfolder}/${name}.jpg`;
  }

  onLocationChange(event: Event): void {
    const value: string = (event.target as HTMLSelectElement).value;
    this.selectedLocation = value ? (value as Locations) : null;
  }

  toggleParticipants(): void {
    this.participantsOpen = !this.participantsOpen;
  }

  markLocationTouched(): void {
    this._locationTouched = true;
  }

  onParticipantsChange(event: Event): void {
    const select: HTMLSelectElement = event.target as HTMLSelectElement;
    this.selectedParticipants = Array.from(select.selectedOptions).map(
      (option: HTMLOptionElement): Participants => option.value as Participants,
    );
  }

  onParticipantsBlur(): void {
    this.participantsOpen = false;
    this._participantsTouched = true;
  }

  onSubmit(): void {
    if (!this.isFormValid) return;

    const payload: SearchFormPayload = {
      date: this.searchForm.controls.date.value,
      location: this.selectedLocation,
      participants: this.selectedParticipants,
    };

    console.log(payload);
  }

  adjustClickerValue(isIncrement: boolean): void {
    if (isIncrement) {
      this.clickerValue++;
    } else if (this.clickerValue > 0) {
      this.clickerValue--;
    }
  }

  toggleClickerDateContent(): void {
    this._isClicker = !this._isClicker;
  }
}

export interface SearchFormPayload {
  date: string | null;
  location: Locations | null;
  participants: Participants[];
}

export function validDateValidator(control: AbstractControl): ValidationErrors | null {
  const value: string | null = control.value;
  if (!value) return null;
  if (value.length !== 10) return { invalidDate: true };

  const [d, m, y]: number[] = value.split('.').map(Number);
  const date: Date = new Date(y, m - 1, d);
  const isValid: boolean =
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d;

  return isValid ? null : { invalidDate: true };

}
